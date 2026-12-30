const db = require("../config/db");

// GET all categories
async function getCategories(req, res) {
  try {
    const [categories] = await db.execute(
      "SELECT * FROM categories ORDER BY id ASC"
    );

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// GET one category
async function getCategory(req, res) {
  try {
    const { id } = req.params;

    const [categories] = await db.execute(
      "SELECT * FROM categories WHERE id = ?",
      [id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      category: categories[0],
    });
  } catch (error) {
    console.error("Get category error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// CREATE a category
async function createCategory(req, res) {
  try {
    const { name } = req.body;

    const [result] = await db.execute(
      "INSERT INTO categories (name) VALUES (?)",
      [name]
    );

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category: {
        id: result.insertId,
        name,
      },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    console.error("Create category error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// UPDATE a category
async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const [categories] = await db.execute(
      "SELECT id FROM categories WHERE id = ?",
      [id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    await db.execute(
      "UPDATE categories SET name = ? WHERE id = ?",
      [name, id]
    );

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category: {
        id: Number(id),
        name,
      },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    console.error("Update category error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// DELETE a category
async function deleteCategory(req, res) {
  try {
    const { id } = req.params;

    const [result] = await db.execute(
      "DELETE FROM categories WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    // Prevent deleting categories containing products
    if (
      error.code === "ER_ROW_IS_REFERENCED_2" ||
      error.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a category containing products",
      });
    }

    console.error("Delete category error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};