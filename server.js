require("dotenv").config();
const express = require("express");
const { v4: uuidv4 } = require("uuid");
const pool = require("./db");

const app = express();
app.use(express.json());

/* ================================
   CREATE PASTE
================================ */
app.post("/api/paste", async (req, res) => {
  try {
    const { content, expiresIn, maxViews } = req.body;
    if (!content) {
      return res.status(400).json({ error: "Content required" });
    }

    const id = uuidv4();
    let expiresAt = null;

    if (expiresIn) {
      expiresAt = new Date(Date.now() + expiresIn * 1000);
    }

    await pool.query(
      `INSERT INTO pastes (id, content, expires_at, max_views)
       VALUES ($1, $2, $3, $4)`,
      [id, content, expiresAt, maxViews || null]
    );

    res.json({
      url: `http://localhost:${process.env.PORT}/paste/${id}`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ================================
   VIEW PASTE
================================ */
app.get("/paste/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "SELECT * FROM pastes WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).send("Paste not found");
    }

    const paste = result.rows[0];

    //  Time expiry
    if (paste.expires_at && new Date() > paste.expires_at) {
      await pool.query("DELETE FROM pastes WHERE id=$1", [id]);
      return res.status(410).send("Paste expired");
    }

    //  View expiry
    if (paste.max_views && paste.view_count >= paste.max_views) {
      await pool.query("DELETE FROM pastes WHERE id=$1", [id]);
      return res.status(410).send("Paste expired");
    }

    // increase view count
    await pool.query(
      "UPDATE pastes SET view_count = view_count + 1 WHERE id=$1",
      [id]
    );

    res.send(`
      <h2>Paste Content</h2>
      <pre>${paste.content}</pre>
    `);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

/* ================================
   SERVER START
================================ */
app.listen(process.env.PORT, () => {
  console.log("Server running on port", process.env.PORT);
});
