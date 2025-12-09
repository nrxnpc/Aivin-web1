"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignStatus = exports.TransactionStatus = exports.ActionType = exports.CuisineType = exports.RestaurantStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["USER"] = "user";
    UserRole["RESTAURANT_ADMIN"] = "restaurant_admin";
    UserRole["SUPER_ADMIN"] = "super_admin";
})(UserRole || (exports.UserRole = UserRole = {}));
var RestaurantStatus;
(function (RestaurantStatus) {
    RestaurantStatus["PENDING"] = "pending";
    RestaurantStatus["VERIFIED"] = "verified";
    RestaurantStatus["SUSPENDED"] = "suspended";
    RestaurantStatus["REJECTED"] = "rejected";
})(RestaurantStatus || (exports.RestaurantStatus = RestaurantStatus = {}));
var CuisineType;
(function (CuisineType) {
    CuisineType["RUSSIAN"] = "russian";
    CuisineType["ITALIAN"] = "italian";
    CuisineType["ASIAN"] = "asian";
    CuisineType["EUROPEAN"] = "european";
    CuisineType["AMERICAN"] = "american";
    CuisineType["MEXICAN"] = "mexican";
    CuisineType["INDIAN"] = "indian";
    CuisineType["JAPANESE"] = "japanese";
    CuisineType["CHINESE"] = "chinese";
    CuisineType["MEDITERRANEAN"] = "mediterranean";
    CuisineType["FRENCH"] = "french";
    CuisineType["GEORGIAN"] = "georgian";
    CuisineType["THAI"] = "thai";
    CuisineType["KOREAN"] = "korean";
})(CuisineType || (exports.CuisineType = CuisineType = {}));
var ActionType;
(function (ActionType) {
    ActionType["VIEW"] = "view";
    ActionType["SWIPE_LEFT"] = "swipe_left";
    ActionType["SWIPE_RIGHT"] = "swipe_right";
    ActionType["FAVORITE"] = "favorite";
    ActionType["UNFAVORITE"] = "unfavorite";
    ActionType["CLICK_DETAILS"] = "click_details";
    ActionType["BOOK"] = "book";
    ActionType["CALL"] = "call";
})(ActionType || (exports.ActionType = ActionType = {}));
var TransactionStatus;
(function (TransactionStatus) {
    TransactionStatus["PENDING"] = "pending";
    TransactionStatus["CONFIRMED"] = "confirmed";
    TransactionStatus["FAILED"] = "failed";
    TransactionStatus["REFUNDED"] = "refunded";
})(TransactionStatus || (exports.TransactionStatus = TransactionStatus = {}));
var CampaignStatus;
(function (CampaignStatus) {
    CampaignStatus["DRAFT"] = "draft";
    CampaignStatus["ACTIVE"] = "active";
    CampaignStatus["PAUSED"] = "paused";
    CampaignStatus["EXPIRED"] = "expired";
})(CampaignStatus || (exports.CampaignStatus = CampaignStatus = {}));
//# sourceMappingURL=user-role.enum.js.map