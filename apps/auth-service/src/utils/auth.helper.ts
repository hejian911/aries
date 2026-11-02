import { ValidationError } from "@aries/error-handler";
import crypto from "crypto";

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const validationRegistrationData = (data: any, userType: "user" | "seller") => {
    const { name, email, password, phone_number, country } = data || {};
    if (!name || !email || !password || (userType === "seller" && (!phone_number || !country)))
        throw new ValidationError(`Missing required fields for user type: ${userType}`);
    if (!emailRegex.test(email)) {
        throw new ValidationError("Invalid email!")
    }
}
export const generateAuthCode = () => {
    return crypto.randomInt(10000, 99999).toString();
};

export const checkOtpRestrictions = (email: string) => {

}