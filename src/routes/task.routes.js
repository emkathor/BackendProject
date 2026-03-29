import { Router } from "express";
import {
    getTasks,
    createTask,
    getTaskById,
    updateTask,
    deleteTask,
    createSubTask,
    getSubTasks,
    updateSubTask,
    deleteSubTask
} from "../controllers/task.controllers.js";
import { verifyJWT, validateProjectPermission } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { upload } from "../middlewares/multer.middelware.js";
import { UserRolesEnum } from "../utils/constants.js";

const router = Router({ mergeParams: true });

router.use(verifyJWT);

router.route("/")
    .get(validateProjectPermission(), getTasks)
    .post(
        validateProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]),
        upload.array("attachments", 5),
        createTask
    );

router.route("/:taskId")
    .get(validateProjectPermission(), getTaskById)
    .patch(validateProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]), updateTask)
    .delete(validateProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]), deleteTask);

router.route("/:taskId/subtasks")
    .get(validateProjectPermission(), getSubTasks)
    .post(validateProjectPermission(), createSubTask);

router.route("/subtasks/:subTaskId")
    .patch(validateProjectPermission(), updateSubTask)
    .delete(validateProjectPermission(), deleteSubTask);

export default router;
