const express = require('express');
const routes = require('./routes');
require('dotenv').config();

const app = express();
app.use(express.json());

app.use('/', routes);

// basic error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
