const controller = require('../controllers/productController');
const express = require('express');
const upload = require('../middlewares/imagemiddleware');
const { adminmiddleware } = require('../middlewares/adminmiddleware.js');
const router = express.Router();

router.post('/', adminmiddleware, upload.single('image'), controller.createProduct);
router.get('/', controller.getAllProducts);
router.put('/:id', adminmiddleware, upload.single('image'), controller.updateProduct);
router.delete('/:id', adminmiddleware, controller.deleteProduct);
module.exports = router;
