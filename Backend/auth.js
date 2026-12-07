const jwt = require('jsonwebtoken');
const express = require("express");

const isAutthenticated = (req, res, next) =>{
    
    //to get token from header
    const authHeader = req.get("Authorization");
    if(!authHeader){
        return res.status(401).json({ error: 'Authorization header is missing' });
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ error: 'Token is missing' });
    }
    //decoded token
    let decodedToken;
    try {
        decodedToken = jwt.verify(token, "mysecretkey");
        
    } catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    if (!decodedToken){
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    req.userId = decodedToken.userId;
        next();
}

module.exports = isAutthenticated;