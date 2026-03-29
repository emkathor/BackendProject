import mongoose, { Schema } from "mongoose";
import { AvailableTaskStatus, TaskStatusEnum, AvailableTaskPriority, TaskPriorityEnum } from "../utils/constants.js";

const taskSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: AvailableTaskStatus,
        default: TaskStatusEnum.PENDING,
        required: true
    },
    priority: {
        type: String,
        enum: AvailableTaskPriority,
        default: TaskPriorityEnum.MEDIUM,
        required: true
    },
    dueDate: {
        type: Date,
        required: true
    },
    assignee: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    project: {
        type: Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },
    attachments: {
        url: String,
        mimetype: String,
        size: Number,
    }
}, {timestamps: true})

export const Task = mongoose.model("Task", taskSchema);
