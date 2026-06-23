async function test() {
    const patientData = {
        age: 10,
        bmi: 17,
        geneticMarkers: 'Positive',
        autoantibodies: 'Positive',
        bloodGlucose: 110,
        insulinLevels: 15
        // other fields will default in FastAPI
    };

    try {
        const response = await fetch('http://localhost:8000/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patientData)
        });
        const result = await response.json();
        console.log('Test Result:', JSON.stringify(result, null, 2));
    } catch (e) {
        console.error('Test Failed:', e.message);
    }
}
test();
