const authRouter = require('./auth/auth');
// const userRouter = require('./user/user');
// const profileRouter = require('./profile/profile');

const router = require('express').Router();

router.use('/auth', authRouter);
// router.use('/users', userRouter);
// router.use('/profiles', profileRouter);

module.exports = router;