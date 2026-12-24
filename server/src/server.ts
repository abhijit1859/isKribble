import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import dotenv from "dotenv"
import { SocketConfig } from "./config/socket.js";
dotenv.config()
 

const app=express()

app.use(cors({
  origin:process.env.FRONTEND_URL,
  credentials:true
}))

app.use(cookieParser())

const server=http.createServer(app)
new SocketConfig(server)

server.listen(process.env.PORT,()=>{
  console.log(`server os running on port:${process.env.PORT}`)
})
