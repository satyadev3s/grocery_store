const express=require("express")
const productRoutes=require("./routes/productroute")
const adminRoutes=require("./routes/adminroute")
const emailRouters=require("./routes/emailroutes")
const cartRoutes=require("./routes/cartroutes")
const contactRoutes=require("./routes/contactroutes")
const orderRoutes=require("./routes/orderroutes")
const paymentRoutes=require("./routes/paymentroutes")
const orderAdminRoutes=require("./routes/orderadminroutes")
const searchController=require("./controllers/searchcontroller")
const dotenv=require("dotenv")
const mongoose=require("mongoose")
const path=require("path")
const cors=require("cors")
const app=express()
app.use(cors())
app.use(express.json())
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/itemsproducts", express.static(path.join(__dirname, "itemsproducts")));
const PORT=3000
dotenv.config()

mongoose.connect(process.env.MONGO_URI).then(()=>{
    console.log("Connected to MongoDB");
}).catch((err)=>{
    console.log("Error connecting to MongoDB:", err.message);
})

app.use("/products",productRoutes)
app.use("/admin",adminRoutes)
app.use("/email",emailRouters)
app.use("/cart",cartRoutes)
app.use("/contacts",contactRoutes)
app.use("/orders",orderRoutes)
app.use("/payments",paymentRoutes)
app.use("/admin/orders",orderAdminRoutes)
app.get("/products/search",searchController.searchProducts)

app.listen(PORT,()=>{
   console.log(`Server is running on port ${PORT}`) 
});
