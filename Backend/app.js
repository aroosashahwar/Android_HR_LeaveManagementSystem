const express = require("express");
const app = express();
const cors = require('cors');
app.use(cors());

app.use(express.json());
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: false }));

const router = require('../backend/routes/userRoutes');
app.use(router);

app.use('/signup', router);
app.use('/login', router);
app.use('/resetPassword', router);
app.use('/resetPassword/:id/:token', router);

const isAutthenticated = require("../backend/routes/auth");

app.listen(PORT, () => {
    console.log(`server is running at port no ${PORT}`);
});