import { Schema, model } from 'mongoose';
import type { Counter as CounterType } from '../../types/counter';

const counterSchema = new Schema<CounterType>({
    _id: {
        type: String,
        required: true,
    },
    sequence: {
        type: Number,
        required: true,
        default: 0,
    },
});

export const Counter = model<CounterType>('Counter', counterSchema);
