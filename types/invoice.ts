import type { Consumption } from './consumption';
import type { BillingPeriod } from './billingPeriod';
import { Types } from 'mongoose';

export type InvoiceService = {
    baseAmount: number;
    vatAmount: number;
    totalAmount: number;
    roundedTotalAmount: number;
    isPaid: boolean;
    paidAt?: Date | null;
};

export type Invoice = {
    _id: string;
    invoiceNumber: number;
    issuedAt: Date;

    water?: InvoiceService;
    sewage?: InvoiceService;

    vsWater?: string;
    vsSewage?: string;

    residentSnapshot: {
        degree?: string;
        firstName: string;
        lastName: string;
        streetNumber: number;
        postalCode: number;
        villageName: string;
    };

    billingPeriodSnapshot: {
        dateFrom: Date;
        dateTo: Date;
    };

    consumptionSnapshot: {
        waterMeterNumber?: number;
        startStateM3?: number;
        endStateM3?: number;
        m3Calculated: number;
        peopleCountSnapshot?: number;
    };

    priceListSnapshot: {
        waterPricePerM3: number;
        sewagePricePerM3: number;
        sewageM3PerPerson: number;
        vatPercentage: number;
    };

    consumption: Types.ObjectId | Consumption;
    billingPeriod: Types.ObjectId | BillingPeriod;
};
