// ─── FULL ADVANCED EMERGENCY SOS SYSTEM ─────────────────────

function triggerEmergencySOS() {

    isInVerificationMode = false;

    // Stop timers
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }

    if (userInteractionTimeout) {
        clearTimeout(userInteractionTimeout);
        userInteractionTimeout = null;
    }

    stopSiren();
    stopVibration();

    // Hide overlay
    const overlay = document.getElementById(
        'emergency-verification-overlay'
    );

    if (overlay) {
        overlay.style.display = 'none';
    }

    // ─── Emergency Numbers ───────────────────────

    const ambulanceNumber = "102";

    const emergencyFriends = [
        "8276834031",
        "9330249294"
    ];

    // ─── Patient Details ─────────────────────────

    const patientName =
        document.getElementById('display-name')?.innerText
        || "Unknown User";

    const patientPhone =
        document.getElementById('display-phone')?.innerText
        || "Not Available";

    const patientBlood =
        document.getElementById('display-blood')?.innerText
        || "Unknown";

    const currentTime =
        new Date().toLocaleString();

    // ─── Loading Toast ───────────────────────────

    showToast(
        "🚨 Emergency SOS Activated",
        "Fetching live GPS location..."
    );

    // ─── REAL GPS LOCATION ───────────────────────

    navigator.geolocation.getCurrentPosition(

        // SUCCESS
        (position) => {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            // Live Google Maps Link
            const liveLocation =
                `https://maps.google.com/?q=${latitude},${longitude}`;

            // ─── Professional Emergency Message ───

            const smsMsg =
`🚨 AUTOMATED EMERGENCY ALERT — resQ SAFETY SYSTEM

A possible medical emergency or accident has been detected by the resQ Smart Safety Monitoring System.

Patient Status:
• User may be injured or unconscious
• No response detected during emergency verification
• Automatic SOS escalation activated

User Details:
• Name: ${patientName}
• Phone: ${patientPhone}
• Blood Group: ${patientBlood}

Current GPS Location:
${liveLocation}

Emergency Actions Initiated:
• Ambulance dispatch requested
• Emergency contacts notified
• Live tracking activated

Time Detected:
${currentTime}

Please contact the user immediately or reach the location as soon as possible.

— resQ Emergency Response System`;

            // ─── Ambulance Call ───────────────────

            setTimeout(() => {

                window.location.href =
                    `tel:${ambulanceNumber}`;

            }, 1000);

            // ─── Emergency Contact Calls ──────────

            emergencyFriends.forEach((number, index) => {

                setTimeout(() => {

                    window.open(`tel:${number}`);

                }, 4000 + (index * 4000));

            });

            // ─── Emergency SMS ────────────────────

            emergencyFriends.forEach((number, index) => {

                setTimeout(() => {

                    window.open(
                        `sms:${number}?body=${
                            encodeURIComponent(smsMsg)
                        }`,
                        '_blank'
                    );

                }, 2500 + (index * 2500));

            });

            // ─── Auto Fill Booking ────────────────

            autoFillSOSBooking();

            // ─── Navigate to Tracking ─────────────

            setTimeout(() => {

                navigate('tracking-screen');

                startTrackingPhase1();

            }, 6000);

            // ─── Final Success Message ────────────

            setTimeout(() => {

                showToast(
                    "🚑 Ambulance Dispatched",
                    "Live location shared with emergency contacts."
                );

            }, 7000);

        },

        // ERROR
        (error) => {

            console.error(error);

            showToast(
                "Location Error",
                "Unable to fetch GPS location.",
                true
            );

        },

        // OPTIONS
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}