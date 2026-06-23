async function fullTest() {
    const testData = {
        age: 10,
        bmi: 17,
        geneticMarkers: 'Positive',
        autoantibodies: 'Positive',
        bloodGlucose: 110,
        insulinLevels: 15
    };

    console.log('Sending prediction request to Node.js backend (http://localhost:3001/api/predict)...');
    try {
        const response = await fetch('http://localhost:3001/api/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });
        
        if (!response.ok) {
            const err = await response.text();
            console.error('Error from Node.js:', err);
            return;
        }

        const result = await response.json();
        console.log('--- Full Integration Test Result ---');
        console.log(JSON.stringify(result, null, 2));
    } catch (e) {
        console.error('Test failed to connect:', e.message);
    }
}
fullTest();
