import express from "express";
const routerAdmin = express.Router();
import maenController from "./controllers/maen.controller";
import router from "./router";
import productController from "./controllers/product.controller";
import makeUploader from "./libs/utils/uploader";

/** Restaurant */
routerAdmin.get("/", maenController.goHome);
routerAdmin
  .get("/login", maenController.getLogin)
  .post("/login", maenController.processLogin);
routerAdmin
  .get("/signup", maenController.getSignup)
  .post(
    "/signup",
    makeUploader("members").single("memberImage"),
    maenController.processSignup,
  );

routerAdmin.get("/logout", maenController.logout);
routerAdmin.get("/check-me", maenController.checkAuthSession);

/** Product */
routerAdmin.get(
  "/product/all",
  maenController.verifyMaen,
  productController.getAllproducts,
);
routerAdmin.post(
  "/product/create",
  maenController.verifyMaen,
  //uploadProductImage.single("productImage"),
  makeUploader("products").array("productImages", 5),
  productController.createNewProduct,
);
routerAdmin.post(
  "/product/:id",
  maenController.verifyMaen,
  productController.updateChosenProduct,
);

/** User */
routerAdmin.get(
  "/user/all",
  maenController.verifyMaen,
  maenController.getUsers,
);

routerAdmin.post(
  "/user/edit",
  maenController.verifyMaen,
  maenController.updateChosenUser,
);
export default routerAdmin;
