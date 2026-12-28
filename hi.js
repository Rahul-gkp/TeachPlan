// Additional Hindi UI, validation and operational messages. Data names keep their original spelling.
(() => {
  const dictionary={};
  const lines=`Mobile number (for sign-in)|मोबाइल नंबर (प्रवेश के लिए)
Workspace|कार्यक्षेत्र
Mobile workspace|मोबाइल कार्यक्षेत्र
Previous week|पिछला सप्ताह
Pending|बाकी
Sending|भेज रहे हैं
Check delivery|प्राप्ति जाँचें
Retry scheduled|फिर प्रयास तय है
Session account changed. Sign in again.|खाता बदल गया। फिर साइन इन करें।
Sign in to save.|सहेजने के लिए साइन इन करें।
Set the Apps Script /exec URL in config.js.|config.js में Apps Script का /exec पता डालें।
Check the Apps Script deployment and access settings. A JSON response was expected.|Apps Script की तैनाती और अनुमति जाँचें। सही जवाब नहीं मिला।
Request unsuccessful.|अनुरोध असफल रहा।
Close other TeachPlan tabs and reopen this page.|TeachPlan के बाकी टैब बंद करके पेज फिर खोलें।
Storage unavailable.|स्टोरेज उपलब्ध नहीं है।
Storage error.|स्टोरेज में त्रुटि।
Deploy the supplied V11.1 Code.gs and check the /exec URL in config.js.|दिए गए V11.1 Code.gs को डिप्लॉय करें और config.js में /exec पता जाँचें।
Deploy V11.1 Code.gs before opening this version.|इस संस्करण से पहले V11.1 Code.gs डिप्लॉय करें।
Unexpected workspace response. Check the backend version.|सर्वर का जवाब सही नहीं है। बैकएंड संस्करण जाँचें।
Export worker unavailable. Check the website files.|निर्यात सेवा उपलब्ध नहीं है। वेबसाइट की फ़ाइलें जाँचें।
Check the activity sheet headers.|गतिविधि शीट के कॉलम जाँचें।
Teacher already removed.|शिक्षक पहले ही हटाए जा चुके हैं।
Check the video queue sheet headers.|वीडियो कतार की शीट के कॉलम जाँचें।
Invalid action.|कार्रवाई मान्य नहीं है।
Invalid item type.|विकल्प मान्य नहीं है।
Invalid setup item.|सेटअप का विकल्प मान्य नहीं है।
The spreadsheet owner must initialize TeachPlan first.|पहले शीट मालिक TeachPlan शुरू करें।
Check the existing plans sheet headers before saving.|सहेजने से पहले योजना शीट के कॉलम जाँचें।
Reset syllabus progress|पाठ्यक्रम की प्रगति रीसेट करें
No mobile number yet|मोबाइल नंबर दर्ज नहीं है
Choose a subject|विषय चुनें
Edit mobile|मोबाइल बदलें
New access code|नया एक्सेस कोड
Deactivate|निष्क्रिय करें
Delete|हटाएँ
Deactivated|निष्क्रिय
Subjects|विषय
Hidden from teachers|शिक्षकों से छिपा है
Copied topics start at zero. The current session stays available in Class plans.|कॉपी किए टॉपिक शून्य से शुरू होंगे। वर्तमान सत्र कक्षाओं में उपलब्ध रहेगा।
Copy batches|बैच कॉपी करें
Copy syllabus|पाठ्यक्रम कॉपी करें
Copy teacher assignments|शिक्षक आवंटन कॉपी करें
Reset progress for|इनकी प्रगति रीसेट करें
All batches|सभी बैच
Classes logged until now are removed from the dashboard, reports and PDF, and all counts go back to 0. They stay saved in your Google Sheet. This cannot be undone from the app.|पुरानी कक्षाएँ डैशबोर्ड, रिपोर्ट और पीडीएफ से हट जाएँगी। गिनती फिर शून्य से शुरू होगी। रिकॉर्ड Google शीट में रहेंगे। इसे ऐप से वापस नहीं कर सकते।
Existing lecture records stay available in reports.|पुराने लेक्चर रिपोर्ट में उपलब्ध रहेंगे।
The teacher loses access. Class history stays in reports. Restore the account in the recycle bin.|शिक्षक का प्रवेश बंद हो जाएगा। रिपोर्ट में पुरानी कक्षाएँ रहेंगी। रीसायकल बिन से खाता वापस लाएँ।
The old access code will stop working and the teacher will be signed out. Give the new code privately to this teacher.|पुराना कोड काम करना बंद कर देगा और शिक्षक साइन आउट हो जाएँगे। नया कोड निजी तौर पर दें।
Saved.|सहेजा गया।
No syllabus target linked|पाठ्यक्रम का लक्ष्य नहीं जुड़ा है
lectures|लेक्चर
Batch topic progress|बैच की टॉपिक प्रगति
above target|लक्ष्य से अधिक
remaining|बाकी
· Target includes discussion|· चर्चा लक्ष्य में शामिल है
Follow-up notes|फ़ॉलो-अप नोट
Lectures taken|लिए गए लेक्चर
Assignment|आवंटन
Syllabus topic|पाठ्यक्रम का टॉपिक
Planned topic|नियोजित टॉपिक
Planned time|तय समय
Status|स्थिति
Covered|पढ़ाया गया
Actual time|वास्तविक समय
Rescheduled time|बदला समय
Linked topic|जुड़ा टॉपिक
Edited|बदला गया
Created|बनाया गया
Loading history…|इतिहास खुल रहा है…
Subject:|विषय
Give these details privately to the teacher. The code is shown only once.|यह जानकारी शिक्षक को निजी तौर पर दें। कोड केवल एक बार दिखेगा।
Import uploaded syllabus|अपलोड किया पाठ्यक्रम आयात करें
Target batch|लक्षित बैच
Uploaded course|अपलोड किया कोर्स
topics ·|टॉपिक ·
assigned lectures|आवंटित लेक्चर
The printed total is|मुद्रित कुल है
. Chapter targets add up to|। अध्यायों के लक्ष्यों का योग है
and are used for progress.|और इन्हीं से प्रगति की गणना होती है।
Importing…|आयात हो रहा है…
Import into batch|बैच में आयात करें
+ Add topic|+ टॉपिक जोड़ें
Existing lecture records stay in reports.|पुरानी कक्षाएँ रिपोर्ट में रहेंगी।
Archive topic|टॉपिक संग्रहित करें
Import complete|आयात पूरा हुआ
topics added ·|टॉपिक जुड़े ·
chapter headings updated ·|अध्याय शीर्षक बदले ·
already present|पहले से मौजूद
existing topics need review|मौजूदा टॉपिक जाँचें
Selected teacher|चुने हुए शिक्षक
lectures taken ·|लेक्चर पढ़ाए ·
planned for this batch, including discussion|इस बैच के लिए तय, चर्चा सहित
Your progress ·|आपकी प्रगति ·
No lectures recorded|कोई लेक्चर दर्ज नहीं
· Unfinished|· अधूरा
Edit syllabus topic|टॉपिक बदलें
Add syllabus topic|पाठ्यक्रम में टॉपिक जोड़ें
Chapter|अध्याय
Topic|टॉपिक
Teaching order|पढ़ाने का क्रम
Planned lectures including discussion|चर्चा सहित नियोजित लेक्चर
Save topic|टॉपिक सहेजें
Select date|तारीख चुनें
Previous month|पिछला महीना
Next month|अगला महीना
OK|ठीक है
Select time|समय चुनें
Hour|घंटा
Minute|मिनट
Choose hour|घंटा चुनें
Choose minute|मिनट चुनें
Loading your dashboard|डैशबोर्ड खुल रहा है
Admin mobile number|एडमिन का मोबाइल नंबर
Use mobile number instead|मोबाइल नंबर से प्रवेश करें
Use password instead|पासवर्ड से प्रवेश करें
Preview teacher dashboard|शिक्षक डैशबोर्ड देखें
topics added,|टॉपिक जोड़े गए,
already there.|पहले से मौजूद।
skipped because they differ from what is there:|अंतर के कारण छोड़े गए
Class 8–10 syllabus (2026–27)|कक्षा 8–10 का पाठ्यक्रम (2026–27)
Creates any missing batches and subjects and adds their topics. Safe to tap again: nothing is added twice.|बाकी बैच, विषय और टॉपिक जोड़े जाएँगे। दोबारा दबाने पर डुप्लिकेट नहीं बनेंगे।
Loading…|खुल रहा है…
Load syllabus|पाठ्यक्रम लोड करें
Ask your admin to set your subject before adding a batch.|बैच जोड़ने से पहले एडमिन से विषय तय करवाएँ।
Adding…|जोड़ रहे हैं…
No other batches to add.|जोड़ने के लिए और बैच नहीं हैं।
On: teachers can add batches to themselves from My batches.|चालू है। शिक्षक मेरे बैच से अपने बैच जोड़ सकते हैं।
Off: only the admin can assign batches.|बंद है। केवल एडमिन बैच आवंटित कर सकते हैं।
Activate|चालू करें
Remove this batch from the teacher? Logged classes stay in reports.|शिक्षक से यह बैच हटाएँ? पुरानी कक्षाएँ रिपोर्ट में रहेंगी।
No assignments yet.|कोई आवंटन नहीं।
Show this batch to teachers|यह बैच शिक्षकों को दिखाएँ
Hide this batch from teachers|यह बैच शिक्षकों से छिपाएँ
Unhide|दिखाएँ
Hide|छिपाएँ
Lets you sign in with just this number on a device where you have already used your password.|जिस डिवाइस पर पासवर्ड से साइन इन किया है वहाँ इस नंबर से प्रवेश कर सकते हैं।
Teachers also need an access code|शिक्षकों को एक्सेस कोड भी चाहिए
When off, anyone who knows a teacher’s mobile number can sign in as that teacher.|बंद करने पर शिक्षक का मोबाइल नंबर जानने वाला कोई भी व्यक्ति उनके खाते में प्रवेश कर सकता है।
Class logged|कक्षा दर्ज
Class edited|कक्षा बदली
Failed sign-in|असफल साइन इन
Rejected request|अनुरोध अस्वीकृत
Daily reminders|दैनिक रिमाइंडर
Teacher sign-in|शिक्षक साइन इन
Admin sign-in|एडमिन साइन इन
Admin device sign-in|एडमिन डिवाइस साइन इन
Code reset|कोड रीसेट
Subject changed|विषय बदला
Bulk assignments|एक साथ आवंटन
Class removed|कक्षा हटाई
Class restored|कक्षा वापस लाई गई
Teacher restored|शिक्षक खाता बहाल
Teacher removed|शिक्षक हटाया
Announcement|सूचना
Announcement removed|सूचना हटाई
Settings changed|सेटिंग्स बदलीं
Chapter feedback|अध्याय की प्रतिक्रिया
Course|कोर्स
Day exception|दिन का अपवाद
Setup changed|सेटअप बदला
Syllabus changed|पाठ्यक्रम बदला
Batch visibility|बैच दृश्यता
Teacher mobile changed|मोबाइल नंबर बदला
Session started|सत्र शुरू
Session renamed|सत्र का नाम बदला
Progress reset|प्रगति रीसेट
Roster changed|सूची बदली
Assignment removed|आवंटन हटाया
Batch added|बैच जोड़ा
Batch restored|बैच वापस लाया गया
Video retry|वीडियो फिर भेजना
Target changed|लक्ष्य बदला
Syllabus import|पाठ्यक्रम आयात
Plan import|योजना आयात
Date / time (IST)|तारीख और समय (IST)
Coverage|विवरण
Lectures|लेक्चर
Follow-up|फ़ॉलो-अप
Current session|वर्तमान सत्र
Unknown request.|अनुरोध मान्य नहीं है।
Manager access required.|एडमिन की अनुमति चाहिए।
Enter a lecture count between 0.5 and 10000, in whole or half lectures.|0.5 से 10000 तक पूरे या आधे लेक्चर दर्ज करें।
Enter a valid class date and time.|कक्षा की सही तारीख और समय दर्ज करें।
Record no longer available. Refresh and try again.|रिकॉर्ड उपलब्ध नहीं। रिफ्रेश करके फिर कोशिश करें।
This class is assigned to another teacher.|यह कक्षा दूसरे शिक्षक की है।
Unknown class.|कक्षा नहीं मिली।
Invalid plan ID.|योजना आईडी मान्य नहीं।
This class is in the recycle bin.|यह कक्षा रीसायकल बिन में है।
Choose the teacher’s current subject.|शिक्षक का वर्तमान विषय चुनें।
This batch was removed from the teacher.|यह बैच शिक्षक से हटा दिया गया है।
Ask your manager to transfer this plan.|योजना स्थानांतरित करने के लिए एडमिन से कहें।
Plan ID already in use.|योजना आईडी उपयोग में है।
Another edit was saved. Close the form and refresh.|एक और बदलाव सहेजा गया। फ़ॉर्म बंद करके रिफ्रेश करें।
Another edit was saved. Review the current class before retrying.|एक और बदलाव सहेजा गया। फिर कोशिश करने से पहले कक्षा जाँचें।
This topic is archived.|यह टॉपिक संग्रहित है।
Choose a topic for the assigned batch and subject.|आवंटित बैच और विषय का टॉपिक चुनें।
Invalid class status.|कक्षा की स्थिति मान्य नहीं है।
This teacher already has a running class. Finish that class first.|शिक्षक की कक्षा पहले से चल रही है। पहले उसे समाप्त करें।
Choose the time the class was taught. Future classes can be saved as planned.|कक्षा का वास्तविक समय चुनें। भविष्य की कक्षा योजना के रूप में सहेजें।
Select a different rescheduled time.|दूसरा समय चुनें।
Possible duplicate. Same batch and topic within 30 minutes.|संभावित डुप्लिकेट। 30 मिनट के अंदर वही बैच और टॉपिक दर्ज है।
The video form could not be opened.|वीडियो फ़ॉर्म नहीं खुला।
Select a taught class outcome.|पढ़ाई गई कक्षा का परिणाम चुनें।
Ask your admin to assign this batch to you.|एडमिन से यह बैच आवंटित करवाएँ।
Select an active teacher.|सक्रिय शिक्षक चुनें।
Choose a subject for this teacher.|इस शिक्षक का विषय चुनें।
Name already exists.|यह नाम पहले से मौजूद है।
Batch or subject changed.|बैच या विषय बदल गया है।
This teaching order is already used.|पढ़ाने का यह क्रम पहले से उपयोग में है।
Choose an uploaded syllabus.|अपलोड किया गया पाठ्यक्रम चुनें।
This subject is archived.|यह विषय संग्रहित है।
This session name already exists.|इस नाम का सत्र पहले से है।
Copy batches to copy their syllabus or assignments.|पाठ्यक्रम या आवंटन कॉपी करने के लिए बैच भी कॉपी करें।
Select a teacher.|शिक्षक चुनें।
Finish the running class first.|पहले चल रही कक्षा पूरी करें।
Change the subject for active teachers first.|पहले सक्रिय शिक्षकों का विषय बदलें।
Enter a valid 10-digit mobile number.|सही 10 अंकों का मोबाइल नंबर दर्ज करें।
Select a subject for this teacher first.|पहले इस शिक्षक का विषय चुनें।
Add a mobile number for this teacher first.|पहले शिक्षक का मोबाइल नंबर जोड़ें।
Too many attempts. Try again in 15 minutes.|कई बार प्रयास हो चुका है। 15 मिनट बाद फिर कोशिश करें।
Incorrect password.|गलत पासवर्ड।
Mobile number or access code is incorrect.|मोबाइल नंबर या एक्सेस कोड गलत है।
This mobile number is not registered. Ask your admin to add it.|मोबाइल नंबर पंजीकृत नहीं है। एडमिन से जोड़ने को कहें।
That did not match. Use your admin password instead.|जानकारी मेल नहीं खाती। एडमिन पासवर्ड इस्तेमाल करें।
Ask your admin to set your subject first.|पहले एडमिन से अपना विषय तय करवाएँ।
This batch is archived.|यह बैच संग्रहित है।
Finish the running class before removing this batch.|बैच हटाने से पहले चल रही कक्षा पूरी करें।
Academic session changed. Review the class before submitting.|सत्र बदला है। भेजने से पहले कक्षा जाँचें।
Class records changed. Refresh and export again.|रिकॉर्ड बदल गए। रिफ्रेश करके फिर निर्यात करें।
Only items awaiting review can be retried.|सिर्फ़ जाँच के लिए रुके अनुरोध फिर भेज सकते हैं।
This class is no longer marked as taught.|कक्षा अब पढ़ाई गई के रूप में दर्ज नहीं है।
Check the teacher name in the Google Form.|Google फ़ॉर्म में शिक्षक का नाम जाँचें।
Google Forms did not confirm receipt.|Google फ़ॉर्म से पुष्टि नहीं मिली।
Delivery uncertain. Check the Form responses before retrying.|पुष्टि नहीं हुई। दोबारा भेजने से पहले फ़ॉर्म के जवाब जाँचें।
Worker interrupted. Check the Form responses first.|प्रक्रिया रुकी। पहले फ़ॉर्म के जवाब जाँचें।
Choose a valid date.|सही तारीख चुनें।
Choose up to 366 days.|अधिकतम 366 दिन चुनें।
Academic session changed. Refresh and retry.|सत्र बदल गया है। रिफ्रेश करके फिर कोशिश करें।
Choose teachers and batches.|शिक्षक और बैच चुनें।
Set the teacher’s subject first.|पहले शिक्षक का विषय तय करें।
Select an assigned chapter.|आवंटित अध्याय चुनें।
Choose a difficulty.|कठिनाई चुनें।
Choose a course.|कोर्स चुनें।
Choose a working day or exception.|कार्य दिवस या अपवाद चुनें।
Check working days, time and retention.|कार्य दिवस, समय और बैकअप अवधि जाँचें।
Choose an audience.|प्राप्तकर्ता चुनें।
Remove an older announcement first.|पहले कोई पुरानी सूचना हटाएँ।
Announcement not found.|सूचना नहीं मिली।
Teacher is not in the bin.|शिक्षक रीसायकल बिन में नहीं हैं।
Video delivery in progress. Try again later.|वीडियो भेजा जा रहा है। बाद में कोशिश करें।
Class is not in the bin.|कक्षा रीसायकल बिन में नहीं है।
Academic session changed. Check this class before re-entering it.|सत्र बदल गया है। कक्षा फिर दर्ज करने से पहले जाँचें।
Your sign-in has expired. Please sign in again.|कृपया फिर साइन इन करें।
Open TeachPlan directly to continue.|जारी रखने के लिए TeachPlan सीधे खोलें।
Missing class confirmation. Review the entry.|कक्षा की पुष्टि नहीं मिली। रिकॉर्ड जाँचें।
Missing class confirmation.|कक्षा की पुष्टि नहीं मिली।
The report changed. Refresh and retry.|रिपोर्ट बदल गई। रिफ्रेश करके फिर कोशिश करें।`;
  for(const line of lines.split("\n")){const [en,hi]=line.split("|");dictionary[en]=hi}
  const prefix={"Mobile number for ":"मोबाइल नंबर · ","Subject: ":"विषय · ","The printed total is ":"मुद्रित कुल · ","Check ":"जाँचें · ","Set subject for ":"विषय तय करें · ","New access code for ":"नया एक्सेस कोड · ","Deactivate ":"निष्क्रिय करें · ","Delete ":"हटाएँ · ","Rename ":"नाम बदलें · ","Archive ":"संग्रहित करें · ","Access for ":"प्रवेश · ","This mobile number is already assigned to ":"यह मोबाइल नंबर पहले से आवंटित है · "};
  window.TPHindi=value=>{
    if(typeof value!=="string")return;
    const key=value.trim();
    if(Object.hasOwn(dictionary,key))return value.replace(key,dictionary[key]);
    for(const [start,label] of Object.entries(prefix))if(value.startsWith(start))return label+value.slice(start.length);
  };
})();
