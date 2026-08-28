const SupportTicket = require("../models/SupportTicket");
const Gym = require("../models/Gym");
const AuditLog = require("../models/AuditLog");

// Get All Support Tickets (Super Admin view)
exports.getTickets = async (req, res) => {
  try {
    const { status, category, priority } = req.query;
    let filter = {};

    if (status && status !== "All") filter.status = status;
    if (category && category !== "All") filter.category = category;
    if (priority && priority !== "All") filter.priority = priority;

    const tickets = await SupportTicket.find(filter)
      .populate("gym", "gymName ownerName email phone gymCode")
      .populate("assignedTo", "name email")
      .sort({ updatedAt: -1 });

    res.json({ success: true, count: tickets.length, data: tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create Ticket (Gym Owner or Super Admin on behalf of gym)
exports.createTicket = async (req, res) => {
  try {
    const { gymId, subject, category, priority, message, senderName } = req.body;
    const gym = await Gym.findById(gymId);

    if (!gym || !subject || !message) {
      return res.status(400).json({ success: false, message: "Gym, subject, and message are required." });
    }

    const ticketCode = `TKT-ERP-${Date.now().toString().slice(-6)}`;
    const newTicket = await SupportTicket.create({
      ticketCode,
      gym: gym._id,
      subject,
      category: category || "Technical Support",
      priority: priority || "Medium",
      status: "Open",
      messages: [
        {
          senderType: req.admin ? "SuperAdmin" : "GymOwner",
          senderId: req.admin ? req.admin._id : gym._id,
          senderName: senderName || (req.admin ? req.admin.name : gym.ownerName),
          message,
        },
      ],
    });

    res.status(201).json({ success: true, message: "Ticket opened successfully.", data: newTicket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Reply to Support Ticket
exports.replyTicket = async (req, res) => {
  try {
    const { message, status } = req.body;
    const ticket = await SupportTicket.findById(req.params.id);

    if (!ticket) return res.status(404).json({ success: false, message: "Ticket not found." });

    ticket.messages.push({
      senderType: "SuperAdmin",
      senderId: req.admin._id,
      senderName: req.admin.name,
      message,
    });

    if (status) {
      ticket.status = status;
    } else {
      ticket.status = "In_Progress";
    }

    await ticket.save();

    res.json({ success: true, message: "Reply added.", data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Ticket Status / Assignee
exports.updateTicketStatus = async (req, res) => {
  try {
    const { status, assignedTo, priority } = req.body;
    const ticket = await SupportTicket.findById(req.params.id);

    if (!ticket) return res.status(404).json({ success: false, message: "Ticket not found." });

    if (status) ticket.status = status;
    if (assignedTo) ticket.assignedTo = assignedTo;
    if (priority) ticket.priority = priority;

    await ticket.save();

    await AuditLog.create({
      action: "Support Ticket Updated",
      actorId: req.admin._id,
      actorName: req.admin.name,
      details: `Updated ticket ${ticket.ticketCode} status to '${ticket.status}'`,
    });

    res.json({ success: true, message: "Ticket status updated.", data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
