"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const routerAdmin = express_1.default.Router();
const maen_controller_1 = __importDefault(require("./controllers/maen.controller"));
const product_controller_1 = __importDefault(require("./controllers/product.controller"));
const uploader_1 = __importDefault(require("./libs/utils/uploader"));
/** Restaurant */
routerAdmin.get("/", maen_controller_1.default.goHome);
routerAdmin
    .get("/login", maen_controller_1.default.getLogin)
    .post("/login", maen_controller_1.default.processLogin);
routerAdmin
    .get("/signup", maen_controller_1.default.getSignup)
    .post("/signup", (0, uploader_1.default)("members").single("memberImage"), maen_controller_1.default.processSignup);
routerAdmin.get("/logout", maen_controller_1.default.logout);
routerAdmin.get("/check-me", maen_controller_1.default.checkAuthSession);
/** Product */
routerAdmin.get("/product/all", maen_controller_1.default.verifyMaen, product_controller_1.default.getAllproducts);
routerAdmin.post("/product/create", maen_controller_1.default.verifyMaen, 
//uploadProductImage.single("productImage"),
(0, uploader_1.default)("products").array("productImages", 5), product_controller_1.default.createNewProduct);
routerAdmin.post("/product/:id", maen_controller_1.default.verifyMaen, (0, uploader_1.default)("products").array("productImages", 5), product_controller_1.default.updateChosenProduct);
/** User */
routerAdmin.get("/user/all", maen_controller_1.default.verifyMaen, maen_controller_1.default.getUsers);
routerAdmin.post("/user/edit", maen_controller_1.default.verifyMaen, maen_controller_1.default.updateChosenUser);
exports.default = routerAdmin;
