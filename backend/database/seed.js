const mysql = require("mysql2/promise");
const path = require("path");
const { pathToFileURL } = require("url");

require("dotenv").config({
  path: path.join(__dirname, "../.env"),
});

async function seedDatabase() {
  let db;

  try {
    // Import original Phase 1 products
    const foodPath = path.join(
      __dirname,
      "../../src/data/foods.js"
    );

    const { foods } = await import(
      pathToFileURL(foodPath).href
    );

    // Connect to MySQL
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log("Database connected successfully");

    await db.beginTransaction();

    // Get unique categories
    const categories = [
      ...new Set(foods.map((food) => food.category)),
    ];

    // Insert categories
    for (const category of categories) {
      await db.execute(
        `INSERT INTO categories (name)
         VALUES (?)
         ON DUPLICATE KEY UPDATE name = name`,
        [category]
      );
    }

    console.log(`${categories.length} categories imported`);

    // Insert products
    for (const food of foods) {
      const [rows] = await db.execute(
        "SELECT id FROM categories WHERE name = ?",
        [food.category]
      );

      const categoryId = rows[0].id;

      // Skip products that already exist
      const [existing] = await db.execute(
        "SELECT id FROM products WHERE slug = ?",
        [food.slug]
      );

      if (existing.length > 0) {
        console.log(`Skipped: ${food.name}`);
        continue;
      }

      await db.execute(
        `INSERT INTO products (
          id,
          category_id,
          name,
          slug,
          price,
          image,
          fallback_image,
          description,
          ingredients,
          rating,
          review_count,
          prep_time,
          is_popular,
          is_featured,
          is_available,
          extras
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          food.id,
          categoryId,
          food.name,
          food.slug,
          food.price,
          food.image,
          food.fallbackImage,
          food.description,
          JSON.stringify(food.ingredients),
          food.rating,
          food.reviewCount,
          food.prepTime,
          food.isPopular ? 1 : 0,
          food.isFeatured ? 1 : 0,
          food.isAvailable ? 1 : 0,
          JSON.stringify(food.extras),
        ]
      );

      console.log(`Imported: ${food.name}`);
    }

    await db.commit();

    console.log("Database seeded successfully!");
  } catch (error) {
    if (db) await db.rollback();

    console.error("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    if (db) await db.end();
  }
}

seedDatabase();