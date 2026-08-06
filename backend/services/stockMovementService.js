const mongoose = require("mongoose");

const Inventory = require("../models/Inventory");
const StockMovement = require("../models/StockMovement");

// ======================================================
// Generate Movement Number
// ======================================================

const generateMovementNumber = async () => {

    const lastMovement = await StockMovement.findOne()
        .sort({ createdAt: -1 })
        .select("movementNumber");

    if (!lastMovement) {
        return "MOV000001";
    }

    const number =
        parseInt(
            lastMovement.movementNumber.replace("MOV", ""),
            10
        ) + 1;

    return `MOV${String(number).padStart(6, "0")}`;

};

// ======================================================
// Create Stock Movement
// ======================================================

const createStockMovement = async ({
    session,
    gym,
    branch,
    inventoryId,
    movementType,
    transactionType,
    quantity,
    referenceType,
    referenceId,
    reason,
    remarks,
    createdBy,
}) => {

    const inventory = await Inventory.findById(inventoryId).session(session);

    if (!inventory) {
        throw new Error("Inventory not found.");
    }

    const previousStock = inventory.currentStock;

    let newStock = previousStock;

    if (transactionType === "IN") {

        newStock += quantity;

    } else if (transactionType === "OUT") {

        if (previousStock < quantity) {
            throw new Error(
                `${inventory.itemName} has insufficient stock.`
            );
        }

        newStock -= quantity;

    } else {

        throw new Error("Invalid transaction type.");

    }

    inventory.currentStock = newStock;

    await inventory.save({ session });

    const movementNumber =
        await generateMovementNumber();

    const movement = await StockMovement.create(
        [
            {
                gym,
                branch,

                inventory: inventory._id,

                supplier: inventory.supplier,

                itemCode: inventory.itemCode,
                itemName: inventory.itemName,
                brand: inventory.brand,
                category: inventory.category,
                unit: inventory.unit,

                movementNumber,

                movementType,

                transactionType,

                referenceType,

                referenceId,

                previousStock,

                quantity,

                newStock,

                reason,

                remarks,

                createdBy,
            },
        ],
        { session }
    );

    return movement[0];

};

// ======================================================
// Reverse Stock Movement
// ======================================================

const reverseStockMovement = async ({
    session,
    movementId,
}) => {

    const movement =
        await StockMovement.findById(movementId)
            .session(session);

    if (!movement) {
        throw new Error("Stock movement not found.");
    }

    const inventory =
        await Inventory.findById(
            movement.inventory
        ).session(session);

    if (!inventory) {
        throw new Error("Inventory not found.");
    }

    if (movement.transactionType === "IN") {

        if (inventory.currentStock < movement.quantity) {
            throw new Error(
                "Unable to reverse stock movement."
            );
        }

        inventory.currentStock -= movement.quantity;

    } else {

        inventory.currentStock += movement.quantity;

    }

    await inventory.save({ session });

    movement.isDeleted = true;

    await movement.save({ session });

    return movement;

};

module.exports = {
    createStockMovement,
    reverseStockMovement,
};