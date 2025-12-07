import 'dotenv/config'; 

import app from './app.js';

const PORT = process.env.port || 4000;

app.listen(PORT, () => {
    console.log("AI RFP backend running on http://localhost:"+PORT);
});