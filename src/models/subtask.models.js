import mongoose, { Schema } from "mongoose";
import { AvailableTaskStatus, TaskStatusEnum, AvailableTaskPriority, TaskPriorityEnum } from "../utils/constants.js";

const subTaskSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    task: {
        type: Schema.Types.ObjectId,
        ref: "Task",
        required: true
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
    isCompleted: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    completedBy: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    completedAt: {
        type: Date
    }
}, {timestamps: true})

export const SubTask = mongoose.model("SubTask", subTaskSchema);