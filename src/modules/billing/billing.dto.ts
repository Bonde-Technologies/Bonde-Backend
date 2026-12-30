import { IsBoolean, IsIn, IsOptional, IsString, IsUUID, Matches } from 'class-validator';
import { BILLING_PRODUCT_IDS } from './billing.catalog.js';
export class BillingOrderDto {
  @IsUUID('4') idempotencyKey: string;
  @IsString()
  @IsIn(BILLING_PRODUCT_IDS)
  productId: string;
  @IsIn(['WALLET', 'CARD', 'BANK_TRANSFER']) paymentMethod: string;
  @IsOptional() @IsUUID('4') cardId?: string;
  @IsOptional() @IsBoolean() recurringConsent?: boolean;
}
export class BillingConfirmDto {
  @IsString() @Matches(/^\d{4}$/) passcode: string;
  @IsOptional() @Matches(/^\d+(\.\d{1,2})?$/) acceptedPaymentAmount?: string;
}
