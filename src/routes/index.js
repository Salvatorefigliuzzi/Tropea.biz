import express from "express"


import usersRoutes from "./users.js"
import authRoutes from "./auth.js"

import ruoliRoutes from "./ruoli.js"
import permessiRoutes from "./permessi.js"
import gruppiRoutes from "./gruppi.js"

const router=express.Router()


router.use("/users",usersRoutes)
router.use("/auth",authRoutes)

router.use("/ruoli",ruoliRoutes)
router.use("/permessi",permessiRoutes)
router.use("/gruppi",gruppiRoutes)

export default router;
