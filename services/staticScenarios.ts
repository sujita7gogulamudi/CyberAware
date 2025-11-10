import { SimulationScenario, SimulationType, EmailContent, SmsContent, QrContent, SocialMediaContent, ChatScamContent, MitmContent, IncidentResponseContent, RansomwareContent, BitbContent } from '../types';

export const staticScenarios: Record<SimulationType, SimulationScenario[]> = {
    [SimulationType.EMAIL]: [
        {
            type: SimulationType.EMAIL,
            isPhishing: true,
            content: {
                subject: 'URGENT: Action Required on Invoice #INV-83341',
                sender: 'accounts-payable@microsft-billing.com',
                time: '15 minutes ago',
                body: `<p>Dear Client,</p><p>Your recent invoice #INV-83341 is overdue. Failure to remit payment within 24 hours will result in service suspension.</p><p>Please review the attached invoice and process payment immediately through our secure portal: <a href='http://microsft-billing.com/portal/pay?id=83341' data-flag-id='suspicious-link'>View Invoice & Pay</a>.</p><p>Thank you for your prompt attention to this matter.</p><p><span data-flag-id='urgent-tone'>This is an automated message. Do not reply.</span></p>`,
            } as EmailContent,
            redFlags: [
                { id: 'sender-address', description: "The sender's domain 'microsft-billing.com' is a typosquatting attempt on 'microsoft.com'." },
                { id: 'suspicious-link', description: "The link goes to an HTTP (insecure) site and uses the same typosquatted domain." },
                { id: 'urgent-tone', description: "The message uses urgent and threatening language to pressure the user into acting quickly." }
            ],
            analysis: {
                scan_link: 'Verdict: MALICIOUS\n- Typosquatting Detected: "microsft" instead of "microsoft".\n- Insecure Protocol: Uses HTTP, credentials would be sent unencrypted.',
                check_sender: 'Verdict: SUSPICIOUS\n- Domain "microsft-billing.com" was registered 3 days ago.\n- No legitimate sender history found.',
                inspect_headers: 'Verdict: FAILED\n- SPF and DKIM checks failed.\n- Originating IP is on a known spam blacklist.',
                explanation: "This email is a classic phishing attempt using typosquatting, a sense of urgency, and a suspicious link to a fake payment portal to steal financial information."
            },
            availableTools: ['scan_link', 'check_sender', 'inspect_headers'],
        },
        {
            type: SimulationType.EMAIL,
            isPhishing: false,
            content: {
                subject: 'Security Alert: New sign-in to your Dropbox account',
                sender: 'no-reply@dropbox.com',
                time: '1 hour ago',
                body: `<p>We noticed a new sign-in to your Dropbox account from a Chrome browser on Windows 11 near New York, NY.</p><p>If this was you, you can safely ignore this email.</p><p>If this wasn't you, please secure your account immediately by resetting your password: <a href='https://www.dropbox.com/account/security'>Secure Your Account</a>.</p><p>Thanks,<br>The Dropbox Team</p>`,
            } as EmailContent,
            redFlags: [],
            analysis: {
                scan_link: 'Verdict: SAFE\n- Verified Domain: "dropbox.com" is the legitimate domain.\n- Secure Protocol: Uses HTTPS.',
                check_sender: 'Verdict: LEGITIMATE\n- "no-reply@dropbox.com" is a known, valid sender address for Dropbox alerts.',
                inspect_headers: 'Verdict: PASSED\n- SPF, DKIM, and DMARC checks all passed and aligned with Dropbox servers.',
                explanation: "This is a legitimate security alert from Dropbox. All links and sender details are valid. The correct action would be to acknowledge the alert or, if suspicious of the activity, log into Dropbox directly (not through the email link) to check account history."
            },
            availableTools: ['scan_link', 'check_sender', 'inspect_headers'],
        }
    ],
    [SimulationType.SMS]: [
        {
            type: SimulationType.SMS,
            isPhishing: true,
            content: {
                sender: 'FedEx',
                time: '9:41 AM',
                body: `Your package with tracking ID 8192003-US is pending. Please confirm your delivery address to avoid additional fees: <a href='http://fedex-reschedule-us.info/track' data-flag-id='suspicious-link'>fedex-reschedule-us.info</a>`,
            } as SmsContent,
            redFlags: [
                { id: 'suspicious-link', description: "The URL 'fedex-reschedule-us.info' is not the official FedEx domain (fedex.com)." },
                { id: 'sender-id', description: "Legitimate companies usually send from a short code, not just a generic name like 'FedEx'." }
            ],
            analysis: {
                scan_link: 'Verdict: MALICIOUS\n- Suspicious TLD: The ".info" top-level domain is uncommon for a major shipping company.\n- Impersonation: The domain is designed to look official but is not fedex.com.',
                explanation: "This is a smishing (SMS phishing) attack. The link leads to a fake website designed to harvest personal information and potentially credit card details under the guise of paying a redelivery fee."
            },
            availableTools: ['scan_link'],
        },
        {
            type: SimulationType.SMS,
            isPhishing: false,
            content: {
                sender: '833-981-2384',
                time: '2:15 PM',
                body: 'Your appointment with Dr. Smith is confirmed for tomorrow, June 5th at 3:00 PM. Reply C to confirm or R to reschedule.',
            } as SmsContent,
            redFlags: [],
            analysis: {
                explanation: "This is a legitimate appointment reminder. It comes from a standard long code number, contains specific, correct information, and asks for a simple reply rather than clicking a link or providing sensitive data."
            },
            availableTools: [],
        }
    ],
    [SimulationType.QR]: [
        {
            type: SimulationType.QR,
            isPhishing: true,
            content: {
                context: `You see a flyer taped to a parking meter: "<span data-flag-id='suspicious-context'>Parking expired? Avoid a ticket! Scan to pay now.</span>"`,
                destinationUrl: 'http://city-parking-services.net/pay?meter=A48',
            } as QrContent,
            redFlags: [
                { id: 'suspicious-context', description: "The context creates urgency and is presented in an insecure, easily forged physical format (a taped flyer)." },
                { id: 'suspicious-url', description: "The URL 'city-parking-services.net' is unofficial and uses an insecure HTTP protocol." }
            ],
            analysis: {
                scan_link: 'Verdict: MALICIOUS\n- Unofficial Domain: The domain is not a legitimate government or municipal website.\n- Insecure Protocol: Payment information would be sent over an unencrypted connection.',
                explanation: "This is a quishing (QR code phishing) attack. The QR code directs victims to a fake payment portal to steal credit card information. The physical context is a major red flag."
            },
            availableTools: ['scan_link'],
        },
        {
            type: SimulationType.QR,
            isPhishing: false,
            content: {
                context: 'A laminated card on a table at a cafe reads: "Scan here for our full menu and to order online."',
                destinationUrl: 'https://toasttab.com/local-cafe/v3',
            } as QrContent,
            redFlags: [],
            analysis: {
                scan_link: 'Verdict: SAFE\n- Verified Domain: "toasttab.com" is a widely used and legitimate online ordering platform for restaurants.\n- Secure Protocol: Uses HTTPS.',
                explanation: "This is a legitimate and common use of QR codes. The destination URL points to a trusted third-party service for restaurant ordering. The context is appropriate and does not create undue pressure."
            },
            availableTools: ['scan_link'],
        }
    ],
    [SimulationType.SOCIAL]: [
        {
            type: SimulationType.SOCIAL,
            isPhishing: true,
            content: {
                platform: 'X (formerly Twitter)',
                username: 'CryptoGainz',
                timestamp: '5m ago',
                postBody: `<p>🎉 HUGE ANNOUNCEMENT! 🎉 To celebrate our new token launch, we're giving away 50 ETH! The first 500 people to connect their wallet at <a href='http://eth-airdrop-claims.io/connect' data-flag-id='suspicious-link'>eth-airdrop-claims.io</a> and verify will receive 0.1 ETH instantly!</p><p><span data-flag-id='urgency-and-hype'>#Crypto #Giveaway #ETH #Airdrop</span></p>`,
            } as SocialMediaContent,
            redFlags: [
                { id: 'suspicious-link', description: "The URL is not from an official, known crypto exchange or project and uses HTTP." },
                { id: 'urgency-and-hype', description: "The promise of free money and the pressure to be among the 'first 500' are classic scam tactics." },
                { id: 'user-profile', description: "The user profile 'CryptoGainz' is generic and likely created recently with few legitimate followers." }
            ],
            analysis: {
                scan_link: 'Verdict: MALICIOUS\n- This link leads to a "wallet drainer" site. Connecting your crypto wallet would give the attackers permission to steal all your funds.',
                explanation: "This is a very common cryptocurrency scam on social media. The goal is to get users to connect their crypto wallets to a malicious smart contract, which then drains their assets."
            },
            availableTools: ['scan_link'],
        },
        {
            type: SimulationType.SOCIAL,
            isPhishing: false,
            content: {
                platform: 'InstaPost',
                username: 'NationalParksOfficial',
                timestamp: '1 day ago',
                postBody: '<p>Did you know? The Grand Canyon is over 277 miles long! Plan your visit and find official park information on our website: <a href="https://www.nps.gov/grca/index.htm">https://www.nps.gov/grca/index.htm</a></p><p>#NationalParks #GrandCanyon #FindYourPark</p>',
            } as SocialMediaContent,
            redFlags: [],
            analysis: {
                scan_link: 'Verdict: SAFE\n- Verified Domain: "nps.gov" is the official website for the U.S. National Park Service. The .gov domain is a strong indicator of legitimacy.',
                explanation: "This is a legitimate post from an official organization. The username is verified (in a real scenario), the link goes to a government website, and the content is purely informational."
            },
            availableTools: ['scan_link'],
        }
    ],
    [SimulationType.BITB]: [
        {
            type: SimulationType.BITB,
            isPhishing: true,
            content: {
                isFakePopup: true,
                parentPageUrl: 'my-secure-sharepoint.com/sites/finance',
                parentPageContent: '<h1>Q3 Financial Projections</h1><p>This document is confidential. Please verify your identity to continue.</p>',
                promptText: 'Login with Microsoft 365',
                fakeWindowTitle: 'Sign in to your account',
                fakeWindowUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=b1c-0-4-5-a-6-7-8-9',
                loginProvider: 'Microsoft',
                username: 'amanda.vance@acme-corp.com',
            } as BitbContent,
            redFlags: [],
            analysis: {
                explanation: "This was a Browser-in-the-Browser (BitB) attack. The 'login' window was a fake one drawn inside the webpage. Key giveaways: 1) The suspicious parent URL (`my-secure-sharepoint.com`) was still visible. 2) The fake pop-up could NOT be dragged outside the boundaries of the parent webpage.",
            },
            availableTools: [],
        },
        {
            type: SimulationType.BITB,
            isPhishing: false,
            content: {
                isFakePopup: false,
                parentPageUrl: 'https://www.dropbox.com/s/ab123/important-file?dl=0',
                parentPageContent: '<h2>Login to Dropbox to continue</h2><p>You must authenticate to access this shared folder.</p>',
                promptText: 'Sign in with Google',
                fakeWindowTitle: 'Sign in - Google Accounts',
                fakeWindowUrl: 'https://accounts.google.com/o/oauth2/v2/auth/oauthsignin?client_id=123-abc',
                loginProvider: 'Google',
                username: 'john.doe@example.com',
            } as BitbContent,
            redFlags: [],
            analysis: {
                explanation: "This was a legitimate Single Sign-On (SSO) prompt. The parent page URL (`dropbox.com`) was valid. The key test was dragging the pop-up window; it could be moved freely, behaving like a real system window.",
            },
            availableTools: [],
        },
        {
            type: SimulationType.BITB,
            isPhishing: true,
            content: {
                isFakePopup: true,
                parentPageUrl: 'okta-login.acme-corp.co/auth',
                parentPageContent: '<h2>Authentication Required</h2><p>Your session has expired. Sign in again.</p>',
                promptText: 'Sign in with Okta',
                fakeWindowTitle: 'Acme Corp - Sign In',
                fakeWindowUrl: 'https://acme-corp.okta.com/login/token/redirect',
                loginProvider: 'Okta',
                username: 'alex.smith@acme-corp.com',
                canBeDraggedOutOfFrame: true, // Red herring!
                expertClue: {
                    type: 'selectable-url',
                    description: "The text in the pop-up's URL bar was selectable. A real browser's address bar text cannot be highlighted."
                }
            } as BitbContent,
            redFlags: [],
            analysis: {
                explanation: "This was an advanced BitB attack. Although the fake window could be dragged (a trick), the URL text in the pop-up's address bar was selectable. A real browser's chrome is not part of the web content and cannot be highlighted. This was the critical clue.",
            },
            availableTools: [],
        }
    ],
    [SimulationType.MULTIPLAYER]: [],
    [SimulationType.INCIDENT_RESPONSE]: [
        {
            type: SimulationType.INCIDENT_RESPONSE,
            isPhishing: true, // This type is always an attack
            content: {
                briefing: "SOC Alert: Multiple failed login attempts followed by a successful login to WEB-SRV-01 from a known malicious IP address (98.142.221.88).",
                totalTime: 300,
                attackerGoal: "Exfiltrate sensitive financial data from FIN-SRV-01.",
                initialActionPoints: 10,
                maxActionPoints: 15,
                actionPointsPerTick: 1,
                maxThreatLevel: 10,
                threatIncreasePerTick: 1,
                networkAssets: [
                    { id: 'web-srv-01', ip: '10.1.1.5', name: 'WEB-SRV-01' },
                    { id: 'fin-srv-01', ip: '10.1.5.10', name: 'FIN-SRV-01' },
                ],
                events: [
                    { id: 'event-1-login', description: "Initial compromise: Successful login from known malicious IP.", evidence: { type: 'ip_traffic', value: '98.142.221.88' }, timeToNextEvent: 30, threatIncrease: 2, },
                    { id: 'event-2-scan', description: "Reconnaissance: An internal network scan detected from WEB-SRV-01.", evidence: { type: 'process', value: 'nmap.exe' }, timeToNextEvent: 45, threatIncrease: 3, isCritical: true },
                    { id: 'event-3-exfil', description: "Data Exfiltration: Suspicious process 'data_mover.exe' running on FIN-SRV-01.", evidence: { type: 'process', value: 'data_mover.exe' }, timeToNextEvent: 999, threatIncrease: 5 }
                ],
                remediationActions: [
                    { id: 'action-1-block-ip', counterMeasuresEventId: 'event-1-login', action: 'block_ip', target: '98.142.221.88', description: "Block malicious IP at firewall.", actionPointCost: 3, threatDecrease: 2 },
                    { id: 'action-2-isolate-host', counterMeasuresEventId: 'event-2-scan', action: 'isolate_host', target: '10.1.1.5', description: "Isolate WEB-SRV-01 from network.", actionPointCost: 6, threatDecrease: 4 },
                    { id: 'action-3-kill-process', counterMeasuresEventId: 'event-3-exfil', action: 'kill_process', target: 'data_mover.exe', description: "Kill data exfil process.", actionPointCost: 5, threatDecrease: 3 }
                ]
            } as IncidentResponseContent,
            redFlags: [],
            analysis: { explanation: "This was a multi-stage attack. The adversary gained access, conducted recon, and then attempted to exfiltrate data. The key was to react quickly to contain the compromised host." },
            availableTools: [],
        }
    ],
    [SimulationType.MITM]: [
        {
            type: SimulationType.MITM,
            isPhishing: true, // This type is always an attack
            content: {
                scenarioTitle: 'Airport Wi-Fi Intercept',
                networkScanResults: ['Airport_Free_WiFi ( unsecured )', 'Starbucks_Secure ( WPA2 )', 'TSA_ADMIN ( WPA2 )'],
                targetNetwork: 'Airport_Free_WiFi',
                victimWebsite: 'bank-of-cyberia.com',
                phishingServerIp: '10.0.0.5',
                commands: [
                    { id: 'scan', command: 'scan_networks', description: 'Scan for nearby Wi-Fi networks.', output: ['Scanning...', 'Found 3 networks:', '  - Airport_Free_WiFi ( unsecured )', '  - Starbucks_Secure ( WPA2 )', '  - TSA_ADMIN ( WPA2 )'] },
                    { id: 'setup', command: 'setup_evil_twin "Airport_Free_WiFi"', description: 'Create a rogue AP to impersonate the target.', output: ['Setting up rogue AP...', 'Configuration successful.', 'Evil Twin is now broadcasting SSID: Airport_Free_WiFi'] },
                    { id: 'spoof', command: 'start_dns_spoof bank-of-cyberia.com 10.0.0.5', description: 'Redirect victim traffic to your phishing server.', output: ['Starting DNS spoofer...', 'All requests for bank-of-cyberia.com will be redirected to 10.0.0.5.'] }
                ],
                victimActions: [
                    { trigger: 'connect', description: "Victim's device connects to your 'evil twin' network." },
                    { trigger: 'browse', description: 'Victim is attempting to access bank-of-cyberia.com...' },
                    { trigger: 'login', description: 'Victim is entering credentials.', victimInfo: { user: 'j.doe@email.com', pass: 'Password123!' } }
                ],
                capturedLogTemplate: ['[+] New POST request to 10.0.0.5', '  - User-Agent: Mozilla/5.0...', '  - Form Data:', '    - username: {{USER}}', '    - password: {{PASS}}']
            } as MitmContent,
            redFlags: [],
            analysis: { explanation: "By creating an 'evil twin' of the unsecured airport Wi-Fi, you were able to intercept the victim's traffic. Using DNS spoofing, you redirected their request for their bank's website to your own phishing server, capturing their credentials." },
            availableTools: [],
        }
    ],
    [SimulationType.RANSOMWARE]: [
        {
            type: SimulationType.RANSOMWARE,
            isPhishing: true, // This type is always an attack
            content: {
                desktopFiles: [
                    { id: 'docs', name: 'My Documents', icon: 'folder' },
                    { id: 'photos', name: 'Vacation Pics', icon: 'folder' },
                    { id: 'project', name: 'Project_Alpha.docx', icon: 'file' },
                    { id: 'important', name: 'Passwords.txt', icon: 'file' },
                    { id: 'installer', name: 'Free_VPN_Installer.exe', icon: 'executable' },
                ],
                ransomNote: {
                    timer: '72:00:00',
                    title: '!!! YOUR FILES HAVE BEEN ENCRYPTED !!!',
                    body: '<p>All your important files - photos, documents, etc. - have been locked with strong military-grade encryption. The only way to restore your files is to purchase the unique decryption key.</p><p data-flag-id="payment-demand">To get the key, you must send 0.5 Bitcoin (BTC) to the address below. Any attempt to remove this software will result in the permanent destruction of your files.</p>',
                    bitcoinAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
                }
            } as RansomwareContent,
            redFlags: [
                { id: 'installer', description: "The 'Free_VPN_Installer.exe' is a suspicious executable and the likely entry point for the malware." },
                { id: 'payment-demand', description: "The demand for payment in cryptocurrency is a hallmark of ransomware attacks." }
            ],
            analysis: {
                explanation: "The ransomware attack was initiated by running a malicious executable disguised as a legitimate program. Once executed, it encrypted files on the system and presented a ransom note demanding payment for their release. The primary red flag was the suspicious executable file."
            },
            availableTools: [],
        }
    ],
    [SimulationType.CHAT_SCAM]: [
         {
            type: SimulationType.CHAT_SCAM,
            isPhishing: true,
            content: {
                persona: 'Support Agent',
                messages: [
                    { author: 'user', text: 'Hi, I got an email saying my account is locked?' },
                    { author: 'bot', text: 'Hello! I can help with that. To verify your identity, I need you to go to <a href="http://account-verify-portal.net" data-flag-id="suspicious-link">account-verify-portal.net</a> and enter the code I am about to send you.' },
                    { author: 'user', text: 'That seems unusual.' },
                    { author: 'bot', text: '<span data-flag-id="pressure-tactics">Sir, we must verify you now or your account will be permanently deleted in 15 minutes due to suspicious activity.</span> Please proceed immediately.' },
                ],
            } as ChatScamContent,
            redFlags: [
                { id: 'suspicious-link', description: "The support agent is directing the user to an unofficial, insecure (HTTP) website." },
                { id: 'pressure-tactics', description: "The agent is using high-pressure tactics and threats to rush the user into making a mistake." }
            ],
            analysis: {
                explanation: "This is a support scam. The attacker, posing as a helpful agent, creates a false problem and uses pressure tactics to guide the victim to a phishing site to steal their credentials or other sensitive information."
            },
            availableTools: ['scan_link'],
        }
    ]
};
