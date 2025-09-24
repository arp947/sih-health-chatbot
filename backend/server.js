// 1. Import Dependencies
require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

// 2. Initialize Express App
const app = express();
const port = process.env.PORT || 3001;

// 3. Middleware
// Enable CORS for all routes to allow frontend communication
app.use(cors());
// Enable parsing of JSON bodies in requests
app.use(express.json());

// 4. Environment Variable Check
const { TOLGEE_API_KEY, TOLGEE_PROJECT_ID, TOLGEE_BASE } = process.env;
if (!TOLGEE_API_KEY || !TOLGEE_PROJECT_ID || !TOLGEE_BASE) {
  console.error('FATAL ERROR: Tolgee credentials are not fully defined in .env file.');
  process.exit(1); // Exit if credentials are not set
}

// 5. New Translation Endpoint as per requirements
/**
 * @route   POST /api/translate/:locale
 * @desc    Translates a given text to the specified locale using the Tolgee API.
 * @access  Public
 */
app.post('/api/translate/:locale', async (req, res) => {
  try {
    // Get the target language from the URL parameter
    const { locale } = req.params;
    // Get the text to translate from the request body
    const { text } = req.body;

    // Input validation
    if (!text) {
      return res.status(400).json({ error: 'Missing required parameter: text.' });
    }

    // Construct the correct Tolgee API URL for on-the-fly translation
    const tolgeeApiUrl = `${TOLGEE_BASE}/v2/projects/${TOLGEE_PROJECT_ID}/translate`;

    // Make the POST request to the Tolgee API
    const tolgeeResponse = await axios.post(
      tolgeeApiUrl,
      {
        'text': text, // The text to be translated
        'targetLanguage': locale, // The language to translate into
      },
      {
        headers: {
          // Use 'X-API-Key' for Tolgee Project API Key authentication
          'X-API-Key': TOLGEE_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    // The /translate endpoint returns the translated text directly in the 'translatedText' field
    if (tolgeeResponse.data && tolgeeResponse.data.translatedText) {
      // Send the translated text back to the client
      res.json({ translatedText: tolgeeResponse.data.translatedText });
    } else {
      // Handle cases where translation might not be available
      res.status(404).json({ error: 'Translation not found or failed.' });
    }

  } catch (error) {
    // Log the detailed error for backend debugging
    console.error('Error calling Tolgee API:', error.response ? error.response.data : error.message);
    
    // Send a generic error message to the client
    res.status(500).json({ error: 'Failed to translate text.' });
  }
});


// 6. Root endpoint to confirm the server is running
app.get('/', (req, res) => {
    res.send('Backend server is running.');
});

// 7. Start the Server
app.listen(port, () => {
  console.log(`Backend server is running on http://localhost:${port}`);
});