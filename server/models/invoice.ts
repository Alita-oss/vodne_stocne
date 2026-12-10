import { Types, Schema, model } from 'mongoose';
import type { Invoice as InvoiceType } from '../../types/invoice';

const invoiceServiceSchema = new Schema(
    {
        baseAmount: {
            type: Number,
            required: true,
        },
        vatAmount: {
            type: Number,
            required: true,
        },
        totalAmount: {
            type: Number,
            required: true,
        },
        roundedTotalAmount: {
            type: Number,
            required: true,
        },
        isPaid: {
            type: Boolean,
            required: true,
            default: false,
        },
        paidAt: {
            type: Date,
            required: false,
            default: null,
        },
    },
    { _id: false },
);

const invoiceSchema = new Schema<InvoiceType>({
    invoiceNumber: {
        type: Number,
        required: true,
        unique: true,
    },
    issuedAt: {
        type: Date,
        required: true,
    },

    water: {
        type: invoiceServiceSchema,
        required: false,
    },
    sewage: {
        type: invoiceServiceSchema,
        required: false,
    },

    vsWater: {
        type: String,
        required: false,
    },
    vsSewage: {
        type: String,
        required: false,
    },

    residentSnapshot: {
        degree: String,
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        streetNumber: { type: Number, required: true },
        postalCode: { type: Number, required: true },
        villageName: { type: String, required: true },
    },

    billingPeriodSnapshot: {
        dateFrom: { type: Date, required: true },
        dateTo: { type: Date, required: true },
    },

    consumptionSnapshot: {
        waterMeterNumber: Number,
        startStateM3: Number,
        endStateM3: Number,
        m3Calculated: { type: Number, required: true },
        peopleCountSnapshot: Number,
    },

    priceListSnapshot: {
        waterPricePerM3: { type: Number, required: true },
        sewagePricePerM3: { type: Number, required: true },
        sewageM3PerPerson: { type: Number, required: true },
        vatPercentage: { type: Number, required: true },
    },

    consumption: {
        type: Types.ObjectId,
        ref: 'Consumption',
        required: true,
        unique: true,
    },
    billingPeriod: {
        type: Types.ObjectId,
        ref: 'BillingPeriod',
        required: true,
    },
});

export const Invoice = model<InvoiceType>('Invoice', invoiceSchema);
