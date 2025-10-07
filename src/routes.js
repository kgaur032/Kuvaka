const express = require('express');
const router = express.Router();
const multer = require('multer');

const offerController = require('./controllers/offerController');
const leadsController = require('./controllers/leadsController');
const scoreController = require('./controllers/scoreController');

const upload = multer({ dest: 'uploads/' });

router.post('/offer', offerController.createOffer);
router.post('/leads/upload', upload.single('file'), leadsController.uploadLeads);
router.post('/score', scoreController.runScoring);
router.get('/results', scoreController.getResults);
router.get('/results.csv', scoreController.exportCsv);

module.exports = router;
