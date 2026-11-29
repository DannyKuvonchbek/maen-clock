import { ObjectId } from "mongoose";
import { shapeIntoMongooseObjectId } from "../libs/config";
import { ProductStatus } from "../libs/enums/product.enum";
import Errors, { HttpCode, Message } from "../libs/types/Errors";
import { Member } from "../libs/types/member";
import {
  Order,
  OrderInquiry,
  OrderItemInput,
  OrderUpdateInput,
} from "../libs/types/order";
import OrderModel from "../schema/Order.model";
import OrderItemModel from "../schema/OrderItem.model";
import ProductModel from "../schema/Product.model";
import { OrderStatus } from "../libs/enums/order.enum";
import MemberService from "./Member.service";

class OrderService {
  private readonly orderModel;
  private readonly orderItemModel;
  private readonly memberService;

  constructor() {
    this.orderModel = OrderModel;
    this.orderItemModel = OrderItemModel;
    this.memberService = new MemberService();
  }

  public async createOrder(
    member: Member,
    input: OrderItemInput[],
  ): Promise<Order> {
    if (
      !Array.isArray(input) ||
      input.length === 0 ||
      input.some(
        (item) =>
          !item ||
          !item.productId ||
          !Number.isSafeInteger(item.itemQuantity) ||
          item.itemQuantity < 1,
      )
    ) {
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }

    const pricedItems = input.map((item) => ({
      ...item,
      productId: shapeIntoMongooseObjectId(item.productId),
    }));
    const products = await ProductModel.find({
      _id: { $in: pricedItems.map((item) => item.productId) },
      productStatus: ProductStatus.PROCESS,
    })
      .select("_id productPrice")
      .lean()
      .exec();
    const productPrices = new Map(
      products.map((product) => [String(product._id), product.productPrice]),
    );

    const trustedItems = pricedItems.map((item) => {
      const itemPrice = productPrices.get(String(item.productId));
      if (itemPrice === undefined) {
        throw new Errors(HttpCode.BAD_REQUEST, Message.NO_DATA_FOUND);
      }
      return { ...item, itemPrice };
    });

    const memberId = shapeIntoMongooseObjectId(member._id);
    const amount = trustedItems.reduce(
      (accumulator, item) =>
        accumulator + item.itemPrice * item.itemQuantity,
      0,
    );
    const delivery = amount < 100 ? 5 : 0;

    try {
      const newOrder: Order = await this.orderModel.create({
        orderTotal: amount + delivery,
        orderDelivery: delivery,
        memberId,
      });

      try {
        await this.recordOrderItem((newOrder as any)._id, trustedItems);
      } catch (err) {
        await this.orderItemModel
          .deleteMany({ orderId: (newOrder as any)._id })
          .exec();
        await this.orderModel.deleteOne({ _id: (newOrder as any)._id }).exec();
        throw err;
      }

      return newOrder;
    } catch (err) {
      console.log("Error, model:createOrder:", err);
      if (err instanceof Errors) throw err;
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  private async recordOrderItem(
    orderId: ObjectId,
    input: OrderItemInput[],
  ): Promise<void> {
    await this.orderItemModel.insertMany(
      input.map((item) => ({
        orderId,
        productId: item.productId,
        itemQuantity: item.itemQuantity,
        itemPrice: item.itemPrice,
      })),
    );
  }

  public async getMyOrders(
    member: Member,
    inquiry: OrderInquiry,
  ): Promise<Order[]> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const matches: any = { memberId: memberId };
    if (inquiry.orderStatus) matches.orderStatus = inquiry.orderStatus;

    const result = await this.orderModel
      .aggregate([
        { $match: matches },
        { $sort: { updatedAt: -1 } },
        { $skip: (inquiry.page - 1) * inquiry.limit },
        { $limit: inquiry.limit },
        {
          $lookup: {
            from: "orderItems",
            localField: "_id",
            foreignField: "orderId",
            as: "orderItems",
          },
        },
        {
          $lookup: {
            from: "products",
            localField: "orderItems.productId",
            foreignField: "_id",
            as: "productData",
          },
        },
      ])
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result;
  }

  public async updateOrder(
    member: Member,
    input: OrderUpdateInput,
  ): Promise<Order> {
    const memberId = shapeIntoMongooseObjectId(member._id),
      orderId = shapeIntoMongooseObjectId(input.orderId),
      orderStatus = input.orderStatus;

    const result = await this.orderModel
      .findOneAndUpdate(
        {
          memberId: memberId,
          _id: orderId,
        },
        { orderStatus: orderStatus },
        { new: true },
      )
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

    if (orderStatus === OrderStatus.PROCESS) {
      await this.memberService.addUserPoint(member, 1);
    }

    return result;
  }
}

export default OrderService;
