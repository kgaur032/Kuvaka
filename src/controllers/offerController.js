const store = require('../store');

module.exports.createOffer = (req, res) => {
  const { name, value_props, ideal_use_cases } = req.body;
  if (!name || !value_props || !ideal_use_cases) {
    return res.status(400).json({ error: 'Missing required fields: name, value_props, ideal_use_cases' });
  }
  store.offer = { name, value_props, ideal_use_cases };
  return res.status(201).json({ message: 'Offer saved', offer: store.offer });
};
