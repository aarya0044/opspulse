const Comment = require('../models/Comment');
const Incident = require('../models/Incident');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/incidents/:id/comments
exports.getComments = asyncHandler(async (req, res) => {
  if (!(await Incident.exists({ _id: req.params.id }))) throw new AppError('Incident not found', 404);
  const comments = await Comment.find({ incident: req.params.id })
    .populate('author', 'name email role')
    .sort({ createdAt: 1 });
  res.json({ success: true, data: comments });
});

// POST /api/incidents/:id/comments   body: { author: <userId>, text }
exports.createComment = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new AppError('Incident not found', 404);

  const author = await User.findById(req.body.author);
  if (!author) throw new AppError('Author not found', 404);

  const comment = await Comment.create({ incident: incident._id, author: author._id, text: req.body.text });
  incident.activity.push({ action: 'commented', message: `${author.name} added a comment` });
  await incident.save();

  await comment.populate('author', 'name email role');
  res.status(201).json({ success: true, data: comment });
});
