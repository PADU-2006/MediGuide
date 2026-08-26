import express from "express";
import Record from "../models/Record.js";

const router = express.Router();

/* GET ALL RECORDS */

router.get("/", async (req, res) => {
  try {
    const records = await Record
      .find()
      .sort({ createdAt: -1 });

    res.json(records);

  } catch (error) {

    res.status(500).json({
      message: "Unable to fetch records",
      error: error.message
    });

  }
});


/* CREATE RECORD */

router.post("/", async (req, res) => {

  try {

    const {
      type,
      title,
      description
    } = req.body;

    if (!type || !title || !description) {

      return res.status(400).json({
        message: "All fields are required"
      });

    }

    const record = await Record.create({
      type,
      title,
      description
    });

    res.status(201).json(record);

  } catch (error) {

    res.status(500).json({
      message: "Unable to save record",
      error: error.message
    });

  }

});


/* DELETE RECORD */

router.delete("/:id", async (req, res) => {

  try {

    await Record.findByIdAndDelete(
      req.params.id
    );

    res.json({
      message: "Record deleted successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: "Unable to delete record",
      error: error.message
    });

  }

});


export default router;