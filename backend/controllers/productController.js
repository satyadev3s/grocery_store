const product=require("../models/Products")
const upload = require("../middlewares/imagemiddleware")

const withImageUrl = (item, req) => {
    const productData = item.toObject ? item.toObject() : item
    return {
        ...productData,
        imageUrl: upload.getImageUrl(req, productData.image)
    }
}

exports.createProduct=async(req,res)=>{
    try{
        const {name,price,desc,category,units}=req.body
        const image=req.file? upload.fileToDataUrl(req.file):null
        const products= await product.create({name,price,desc,category,units,image})
        return res.status(200).json({message:"Product created successfully",products:withImageUrl(products, req)})
    }catch(err){
        res.status(500).json({message:err.message})
    }
}
exports.getAllProducts=async(req,res)=>{
    try{
        const products=await product.find()
        return res.status(200).json({
            message:"All products fetched successfully",
            products:products.map((item)=>withImageUrl(item, req))
        })
    }catch(err){
        res.status(500).json({message:err.message})
    }
}

exports.updateProduct=async(req,res)=>{
    try{
        const existingProduct = await product.findById(req.params.id)
        if(!existingProduct){
            return res.status(404).json({message:"Product not found"})
        }

        const {name,price,desc,category,units}=req.body
        existingProduct.name=name
        existingProduct.price=price
        existingProduct.desc=desc
        existingProduct.category=category
        existingProduct.units=units
        if(req.file){
            existingProduct.image=upload.fileToDataUrl(req.file)
        }

        await existingProduct.save()
        return res.status(200).json({
            message:"Product updated successfully",
            product:withImageUrl(existingProduct, req)
        })
    }catch(err){
        return res.status(500).json({message:err.message})
    }
}

exports.deleteProduct=async(req,res)=>{
    try{
        const deletedProduct=await product.findByIdAndDelete(req.params.id)
        if(!deletedProduct){
            return res.status(404).json({message:"Product not found"})
        }
        return res.status(200).json({message:"Product deleted successfully"})
    }catch(err){
        return res.status(500).json({message:err.message})
    }
}
