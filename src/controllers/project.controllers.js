import { Project } from "../models/project.models.js";
import { ProjectMember } from "../models/projectmember.models.js";
import { User} from "../models/user.models.js";
import { UserRolesEnum } from "../utils/constants.js";
import { mongoose } from "mongoose";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";


const createProject = asyncHandler(async (req, res) => {
    const { name, description } = req.body
    const project = await Project.create({
        name,
        description,
        createdBy: new mongoose.Types.ObjectId(req.user?._id),
    });

    await ProjectMember.create({
        project: new mongoose.Types.ObjectId(project._id),
        user: new mongoose.Types.ObjectId(req.user?._id),
        role: UserRolesEnum.ADMIN
    });

    return res.status(201).json(new ApiResponse(201, project, "Project created successfully"));
})

const getProjects = asyncHandler(async (req, res) => {
    const projects = await ProjectMember.aggregate([
        {
            $match: { user: new mongoose.Types.ObjectId(req.user?._id) }
        },
        {
            $lookup: {
                from: "projects",
                localField: "project",
                foreignField: "_id",
                as: "projectDetails"
            }
        },
        {
            $unwind: "$projectDetails"
        },
        {
            $project: {
                _id: 0,
                role: 1,
                project: {
                    _id: "$projectDetails._id",
                    name: "$projectDetails.name",
                    description: "$projectDetails.description",
                    createdAt: "$projectDetails.createdAt",
                    createdBy: "$projectDetails.createdBy"
                }
            }
        }
    ]);

    return res.status(200).json(new ApiResponse(200, projects, "Projects fetched successfully"));
})
const getProjectById = asyncHandler(async (req, res) => {
    const { projectId } = await req.params;

    if(!projectId){
        throw new ApiError(404, "Project not found");
    }

    const project = await Project.findById(projectId);

    return res.status(200).json(new ApiResponse(200, project, "Project fetched successfully"));
})
const updateProject = asyncHandler(async (req, res) => {

    const {name, description} = req.body
    const {projectById} = req.params

    if(!projectById){
        throw new ApiError(404, "Project not found");
    }

    const project = await Project.findByIdAndUpdate(
        projectById,
        {
            name,
            description,
        },
        {
            new: true,
        }
    );

    return res.status(200).json(new ApiResponse(200, project, "Project updated successfully"));
})

const deleteProject = asyncHandler(async (req, res) => {
    const {projectId} = req.params

    if(!projectId){
        throw new ApiError(404, "Project not found");
    }

    const project = await Project.findByIdAndDelete(projectId);

    return res.status(200).json(new ApiResponse(200, project, "Project deleted successfully"));
})
const addMembersToProject = asyncHandler(async (req, res) => {
    const {email, role} = req.body
    const {projectId } = req.params
    const user = await User.findOne({email});

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const project = await ProjectMember.findOneAndUpdate(
        {
            user: new mongoose.Types.ObjectId(user._id), 
            project: new mongoose.Types.ObjectId(projectId)
        }, 
        { role: role },
        {
            new: true,
            upsert: true
        }
    );

    return res.status(200).json(new ApiResponse(200, project, "Member added successfully"));
})
const getProjectMembers = asyncHandler(async (req, res) => {
    const {projectId} = req.params
    
    const projectMembers = await ProjectMember.aggregate([
        {
            $match: {
                project: new mongoose.Types.ObjectId(projectId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            username: 1,
                            fullname: 1,
                            avatar: 1,
                        }
                    }
                ]
            }
        },
        {
            $addFields: {
                user: { $arrayElemAt: ["$user", 0] }
            }
        },
        {
            $project: {
                _id: 0,
                user: 1,
                role: 1,
                createdAt: 1,
                updatedAt: 1,
            }
        }
    ])

    return res.status(200).json(new ApiResponse(200, projectMembers, "Project members fetched successfully"));
})
const deleteMember = asyncHandler(async (req, res) => {
    const {projectId, userID} = req.params
    const projectMember = await ProjectMember.findOne(
        {
            project: new mongoose.Types.ObjectId(projectId),
            user: new mongoose.Types.ObjectId(userID)
        }

    )
    if(!projectMember){
        throw new ApiError(404, "Project member not found");
    }
    await projectMember.deleteOne();
    return res.status(200).json(new ApiResponse(200, projectMember, "Project member deleted successfully"));
})
const updateMemberRole  = asyncHandler(async (req, res) => {
    const { projectId, userID} = req.params
    const {newRole} = req.body

    const projectMember = await ProjectMember.findOneAndUpdate(
        {
            project: new mongoose.Types.ObjectId(projectId),
            user: new mongoose.Types.ObjectId(userID)
        },
        {
            role: newRole
        },
        {
            new: true,
        }
    )

    if(!projectMember){
        throw new ApiError(404, "Project member not found");
    }

    return res.status(200).json(new ApiResponse(200, projectMember, "Project member updated successfully"));
})

export {createProject, getProjects, getProjectById, updateProject, deleteProject, addMembersToProject, getProjectMembers, deleteMember, updateMemberRole};