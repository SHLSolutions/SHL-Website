// Terms of service in English, Hindi, Marathi and Gujarati.
// DRAFT. Matches the rules on /pricing; if you change one, change the other.
// Every project's written quote can override these terms.
// Have it reviewed before relying on it.
//
// English is the original. When you change a clause, change it in all four
// languages and update the date in common.ts.
import { site, payment, share } from '../site';
import { cityIn, legalPath, type LegalDoc, type LegalLang } from './common';

// Time limits used in the terms. Change them here and every language updates.
export const termDays = {
  accept: 7, // days to check a delivered project
  pause: 30, // no reply for this long: project paused
  close: 60, // no reply for this long: project closed
};
const EXAMPLE = 40000; // project price used in the examples

type Vars = {
  m: string;
  city: string;
  privacy: string;
  A: number;
  M: number;
  F: number;
  ex: string;
  exA: string;
  exM: string;
  exF: string;
  accept: number;
  pause: number;
  close: number;
};

export function termsDoc(lang: LegalLang): LegalDoc {
  return docs[lang]({
    m: `<a href="mailto:${site.email}">${site.email}</a>`,
    city: cityIn[lang],
    privacy: legalPath('privacy', lang),
    A: payment.advance,
    M: payment.midway,
    F: payment.final,
    ex: '₹' + EXAMPLE.toLocaleString('en-IN'),
    exA: share(EXAMPLE, payment.advance),
    exM: share(EXAMPLE, payment.midway),
    exF: share(EXAMPLE, payment.final),
    ...termDays,
  });
}

const docs: Record<LegalLang, (v: Vars) => LegalDoc> = {
  // ------------------------------------------------------------------ English
  en: (v) => ({
    title: 'Terms of service',
    description: 'The terms for using the SHL Solutions website and for projects we take on.',
    summary: [
      'Every project starts with a written quote. The quote is what we both follow.',
      `You pay in three parts: ${v.A}% to start, ${v.M}% halfway, ${v.F}% at delivery.`,
      'Until the final payment, the code belongs to SHL Solutions. After it, the code is yours and handed over to you.',
      'Running costs (domain, server, apps) are billed at actual cost, in your name.',
      `After delivery, you have ${v.accept} days to check everything and tell us what's not working.`,
    ],
    sections: [
      {
        h: '1. About these terms',
        blocks: [
          `SHL Solutions is a sole proprietorship based in ${v.city}, India ("we", "us"). These terms cover your use of this website and any work we do for you. If your written quote says something different, the quote wins for that project.`,
        ],
      },
      {
        h: '2. Using this website',
        blocks: [
          "You're welcome to read and share this website. Please don't copy its design, text or code for your own use, try to break or overload it, or send spam through the contact form. Prices shown on the website are a guide. Your written quote is the final price.",
        ],
      },
      {
        h: '3. Quotes and scope',
        blocks: [
          {
            ul: [
              'After a free call, we send a written quote with the price, what is included, what is not, and a timeline.',
              'A quote is valid for 30 days.',
              'Anything not listed in the quote is extra and gets its own price before we start on it.',
              "Any change to what we agreed only counts once it's confirmed in writing, by email or WhatsApp message. Something said on a phone call doesn't change the scope until it's written down.",
            ],
          },
        ],
      },
      {
        h: '4. Payment',
        blocks: [
          {
            ul: [
              `Projects are paid in three parts:<ol><li><b>${v.A}% advance</b>, before work starts</li><li><b>${v.M}% at the halfway point</b>, when the design is approved and the build is underway</li><li><b>${v.F}% at delivery</b>, before the code and accounts are handed over and the site goes live</li></ol>For example, on a ${v.ex} project: ${v.exA} to start, ${v.exM} halfway, and ${v.exF} at delivery.`,
              'Care plans are paid monthly in advance, or yearly in advance (12 months for the price of 10).',
              'Running costs such as domain, hosting, server, database, email, Shopify or payment gateway fees are paid by you at actual cost. Wherever possible, these accounts are opened in your name.',
              'If a payment is late, every delivery date moves back by at least the same number of days, and any launch date we promised no longer applies.',
              "If a payment is more than 15 days late, we may pause work or care services until it's paid.",
              'If SHL Solutions becomes registered for GST, GST will be added to our prices as the law requires, and your quote will show it.',
            ],
          },
        ],
      },
      {
        h: '5. Cancellation and refunds',
        blocks: [
          {
            ul: [
              'If you cancel before we start work, we refund your advance in full.',
              `Once work has started, the advance is not refunded, because it covers the time already spent. For example, if a ${v.ex} project is cancelled after work has started, the ${v.exA} advance already paid is not refunded.`,
              'Payments already made for later stages are not refunded either, and the work stays with SHL Solutions.',
              "Care plans can be cancelled with 30 days' notice. Months already paid are not refunded.",
            ],
          },
        ],
      },
      {
        h: '6. Your part',
        blocks: [
          {
            ul: [
              'Send the content we need (text, photos, logo, product details) on time.',
              'Only send content you have the right to use. You are responsible for it, including copyright on photos and text.',
              'Review previews and reply with feedback within a reasonable time.',
            ],
          },
          'If content or feedback is delayed, the timeline moves by the same amount.',
        ],
      },
      {
        h: '7. If a project goes quiet',
        blocks: [
          {
            ul: [
              `If we don't hear from you, or don't receive content or feedback we need, for <b>${v.pause} days</b>, the project is paused and its place in our schedule is released.`,
              `After <b>${v.close} days</b> without a reply, the project is closed. Payments for the work done up to that point become due, and the work stays with SHL Solutions until they're paid.`,
              "To restart a closed project, we'll send a new quote and timeline.",
            ],
          },
        ],
      },
      {
        h: '8. Delivery and acceptance',
        blocks: [
          {
            ul: [
              `When the work is ready, we share it with you for a final check. You then have <b>${v.accept} days</b> to tell us about anything that doesn't work as agreed in the quote.`,
              `We fix those points, and the project counts as delivered. If you don't report anything within ${v.accept} days, the project counts as accepted.`,
              'The final payment is due on delivery. The 15 days of free bug fixes start from the delivery date.',
            ],
          },
        ],
      },
      {
        h: '9. Changes and fixes',
        blocks: [
          {
            ul: [
              'Every project includes 2 rounds of changes during the build.',
              "After delivery, we fix bugs for free for 15 days. A bug is something that doesn't work as agreed in the quote. A new idea or a different design is a change, not a bug.",
              'After that, changes are charged as listed on our <a href="/pricing#changes">pricing page</a>, or included in a care plan. Unused care-plan edits don\'t carry over to the next month.',
            ],
          },
        ],
      },
      {
        h: '10. Who owns what',
        blocks: [
          {
            ul: [
              '<b>Until the final payment is made</b>, SHL Solutions owns all the code, designs and other work created for your project. Previews are shared on our own preview link so you can review them. They may not be copied, published or used elsewhere.',
              "<b>When the final payment is made</b>, ownership of the finished website or app passes to you. We hand over the complete code and access to every account in your name. After handover we don't keep a copy of your project's code, unless you choose a care plan, in which case we keep access only to maintain it for you.",
              '<b>Always yours, from day one:</b> your domain (registered in your name), and the text, photos, logo and other content you give us.',
              'If a project is cancelled before the final payment, the code and designs stay with SHL Solutions.',
              'We keep the right to reuse our own general building blocks and know-how, such as code patterns and components that are not specific to your business, in other projects.',
              'Third-party tools (such as Shopify, themes, plugins and fonts) remain under their own licences, which you agree to when we use them in your project.',
              "We may show the finished work (screenshots, a link and a short description) in our portfolio. Tell us in writing if you'd rather we didn't, and we won't.",
            ],
          },
        ],
      },
      {
        h: '11. After handover',
        blocks: [
          'Unless you have a care plan with us, once the project is handed over you are responsible for:',
          {
            ul: [
              'Keeping your passwords and account access safe, and deciding who else gets access',
              'Renewing your domain, hosting and other services on time',
              'Changes, updates and security of the site from then on',
            ],
          },
          "We're always happy to help after handover, charged at the rates on our pricing page.",
        ],
      },
      {
        h: "12. Your business's legal duties",
        blocks: [
          "You are responsible for what your website says and sells, and for following the laws that apply to your business. That includes your own privacy policy and terms for your customers, product and price claims, and licences or registrations your business needs (for example FSSAI for food businesses). We can set up standard pages for you, but we don't give legal advice.",
        ],
      },
      {
        h: "13. Work we don't take on",
        blocks: [
          "We may refuse a project, or stop one, if it involves anything illegal, scams or misleading claims, gambling, adult content, hate or harassment, or copying someone else's brand or design. If we stop a project for one of these reasons, payments already made are not refunded.",
        ],
      },
      {
        h: '14. How we work',
        blocks: [
          "We may use software tools, including AI assistants, to help write code and text. Every piece of work is reviewed and tested by us before it reaches you, and we're responsible for what we deliver.",
        ],
      },
      {
        h: '15. Third-party services',
        blocks: [
          "Your project may depend on outside services such as hosting providers, domain registrars, Shopify, Razorpay or WhatsApp. We choose reliable ones, but we are not responsible for their outages, price changes or policy changes. If one of them affects your site, we'll help fix it, and work outside your care plan is charged at our normal rates.",
        ],
      },
      {
        h: "16. What we can't promise",
        blocks: [
          "We build every site with good search basics and fast loading, but we can't guarantee Google rankings, visitor numbers, enquiries or sales. Those also depend on your market, your offer and your marketing.",
        ],
      },
      {
        h: '17. Limits of our responsibility',
        blocks: [
          'We build and test carefully, but no website is ever completely free of bugs or downtime. We are not responsible for indirect losses such as lost sales or profits. Our total responsibility for any project is limited to the amount you paid us for that project.',
        ],
      },
      {
        h: '18. Events outside our control',
        blocks: [
          'Neither of us is responsible for delays caused by events outside our reasonable control, such as natural disasters, widespread internet or power outages, illness, or government action. If this happens, timelines move by the time lost.',
        ],
      },
      {
        h: '19. Confidentiality',
        blocks: [
          `We keep your business information, logins and customer data private, use them only for your project, and hand back or delete access when the work ends. How we handle personal data is explained in our <a href="${v.privacy}">privacy policy</a>.`,
        ],
      },
      {
        h: '20. Disputes',
        blocks: [
          "If something goes wrong, email us first and we'll try to sort it out together. These terms are governed by the laws of India, and any dispute will be handled by the courts in Palghar district, Maharashtra.",
        ],
      },
      {
        h: '21. General',
        blocks: [
          {
            ul: [
              'Your written quote and these terms together are the full agreement between us for your project.',
              'If any part of these terms is found to be invalid, the rest still applies.',
              "If we don't enforce a term straight away, we can still enforce it later.",
              'These terms are available in English, Hindi, Marathi and Gujarati. If a translation differs from the English version, the English version applies.',
            ],
          },
        ],
      },
      {
        h: '22. Changes to these terms',
        blocks: [
          'We may update these terms from time to time. The version that applies to your project is the one in force when you accepted your quote.',
        ],
      },
    ],
    footer: [v.m],
  }),

  // -------------------------------------------------------------------- Hindi
  hi: (v) => ({
    title: 'सेवा की शर्तें',
    description: 'SHL Solutions की वेबसाइट इस्तेमाल करने और हमारे प्रोजेक्ट्स की शर्तें।',
    summary: [
      'हर प्रोजेक्ट लिखित कोटेशन से शुरू होता है। हम दोनों उसी कोटेशन का पालन करते हैं।',
      `भुगतान तीन हिस्सों में: शुरू करने पर ${v.A}%, आधा काम होने पर ${v.M}%, डिलीवरी पर ${v.F}%।`,
      'अंतिम भुगतान तक कोड SHL Solutions का होता है। उसके बाद कोड आपका है और आपको सौंप दिया जाता है।',
      'चालू खर्च (डोमेन, सर्वर, ऐप्स) असली लागत पर, आपके नाम पर बिल किए जाते हैं।',
      `डिलीवरी के बाद आपके पास सब कुछ जाँचने और कोई कमी बताने के लिए ${v.accept} दिन होते हैं।`,
    ],
    sections: [
      {
        h: '1. इन शर्तों के बारे में',
        blocks: [
          `SHL Solutions ${v.city}, भारत में स्थित एक एकल स्वामित्व व्यवसाय है ("हम")। ये शर्तें इस वेबसाइट के इस्तेमाल और आपके लिए किए गए हर काम पर लागू होती हैं। अगर आपके लिखित कोटेशन में कुछ अलग लिखा है, तो उस प्रोजेक्ट के लिए कोटेशन मान्य होगा।`,
        ],
      },
      {
        h: '2. इस वेबसाइट का इस्तेमाल',
        blocks: [
          'आप यह वेबसाइट पढ़ और शेयर कर सकते हैं। कृपया इसका डिज़ाइन, टेक्स्ट या कोड अपने इस्तेमाल के लिए कॉपी न करें, इसे बिगाड़ने या उस पर ज़्यादा लोड डालने की कोशिश न करें, और संपर्क फ़ॉर्म से स्पैम न भेजें। वेबसाइट पर दी गई कीमतें अनुमान के लिए हैं। अंतिम कीमत आपके लिखित कोटेशन में होती है।',
        ],
      },
      {
        h: '3. कोटेशन और काम का दायरा',
        blocks: [
          {
            ul: [
              'फ़्री कॉल के बाद हम लिखित कोटेशन भेजते हैं, जिसमें कीमत, क्या शामिल है, क्या शामिल नहीं है, और समय-सीमा होती है।',
              'कोटेशन 30 दिनों तक मान्य है।',
              'कोटेशन में जो नहीं लिखा है, वह अतिरिक्त है, और उस पर काम शुरू करने से पहले उसकी अलग कीमत तय होती है।',
              'तय काम में कोई भी बदलाव तभी मान्य होगा जब वह ईमेल या WhatsApp संदेश से लिखित में पक्का हो जाए। फ़ोन कॉल पर कही गई बात तब तक दायरा नहीं बदलती, जब तक वह लिखित में न हो।',
            ],
          },
        ],
      },
      {
        h: '4. भुगतान',
        blocks: [
          {
            ul: [
              `प्रोजेक्ट का भुगतान तीन हिस्सों में होता है:<ol><li><b>${v.A}% एडवांस</b>, काम शुरू होने से पहले</li><li><b>${v.M}% आधे रास्ते पर</b>, जब डिज़ाइन मंज़ूर हो जाए और काम चल रहा हो</li><li><b>${v.F}% डिलीवरी पर</b>, कोड और अकाउंट्स सौंपने और साइट लाइव होने से पहले</li></ol>उदाहरण के लिए, ${v.ex} के प्रोजेक्ट पर: शुरू में ${v.exA}, आधे रास्ते पर ${v.exM}, और डिलीवरी पर ${v.exF}।`,
              'केयर प्लान का भुगतान हर महीने एडवांस में, या पूरे साल का एक साथ एडवांस में (10 महीनों की कीमत में 12 महीने) होता है।',
              'डोमेन, होस्टिंग, सर्वर, डेटाबेस, ईमेल, Shopify या पेमेंट गेटवे फ़ीस जैसे चालू खर्च आप असली लागत पर देते हैं। जहाँ तक हो सके, ये अकाउंट आपके नाम पर खोले जाते हैं।',
              'अगर भुगतान देर से होता है, तो हर डिलीवरी तारीख कम से कम उतने ही दिन आगे खिसक जाती है, और हमारी बताई गई लॉन्च तारीख लागू नहीं रहती।',
              'अगर भुगतान 15 दिन से ज़्यादा देर से होता है, तो भुगतान होने तक हम काम या केयर सेवाएँ रोक सकते हैं।',
              'अगर SHL Solutions GST के लिए रजिस्टर होता है, तो कानून के अनुसार हमारी कीमतों पर GST जोड़ा जाएगा, और आपके कोटेशन में दिखाया जाएगा।',
            ],
          },
        ],
      },
      {
        h: '5. रद्द करना और रिफ़ंड',
        blocks: [
          {
            ul: [
              'अगर आप काम शुरू होने से पहले रद्द करते हैं, तो हम आपका पूरा एडवांस लौटा देंगे।',
              `काम शुरू होने के बाद एडवांस वापस नहीं होता, क्योंकि वह पहले से किए गए काम के समय का भुगतान है। उदाहरण के लिए, अगर ${v.ex} का प्रोजेक्ट काम शुरू होने के बाद रद्द होता है, तो दिया गया ${v.exA} का एडवांस वापस नहीं होगा।`,
              'बाद के चरणों के लिए किए गए भुगतान भी वापस नहीं होते, और काम SHL Solutions के पास रहता है।',
              'केयर प्लान 30 दिन के नोटिस पर रद्द किए जा सकते हैं। जिन महीनों का भुगतान हो चुका है, उनका रिफ़ंड नहीं होता।',
            ],
          },
        ],
      },
      {
        h: '6. आपकी ज़िम्मेदारी',
        blocks: [
          {
            ul: [
              'हमें ज़रूरी कंटेंट (टेक्स्ट, फ़ोटो, लोगो, प्रोडक्ट की जानकारी) समय पर भेजें।',
              'सिर्फ़ वही कंटेंट भेजें जिसे इस्तेमाल करने का आपको अधिकार है। फ़ोटो और टेक्स्ट के कॉपीराइट सहित उसकी ज़िम्मेदारी आपकी है।',
              'प्रीव्यू देखें और उचित समय में अपनी राय भेजें।',
            ],
          },
          'अगर कंटेंट या राय देर से आती है, तो समय-सीमा भी उतनी ही आगे बढ़ जाती है।',
        ],
      },
      {
        h: '7. अगर प्रोजेक्ट रुक जाए',
        blocks: [
          {
            ul: [
              `अगर <b>${v.pause} दिनों</b> तक हमें आपसे कोई जवाब, या ज़रूरी कंटेंट या राय नहीं मिलती, तो प्रोजेक्ट रोक दिया जाता है और हमारे शेड्यूल में उसकी जगह छोड़ दी जाती है।`,
              `<b>${v.close} दिनों</b> तक कोई जवाब न मिलने पर प्रोजेक्ट बंद कर दिया जाता है। तब तक किए गए काम का भुगतान देय हो जाता है, और भुगतान होने तक काम SHL Solutions के पास रहता है।`,
              'बंद प्रोजेक्ट दोबारा शुरू करने के लिए हम नया कोटेशन और नई समय-सीमा भेजेंगे।',
            ],
          },
        ],
      },
      {
        h: '8. डिलीवरी और स्वीकृति',
        blocks: [
          {
            ul: [
              `काम तैयार होने पर हम उसे अंतिम जाँच के लिए आपके साथ शेयर करते हैं। फिर आपके पास <b>${v.accept} दिन</b> होते हैं यह बताने के लिए कि कोटेशन के अनुसार क्या ठीक से काम नहीं कर रहा।`,
              `हम वे बातें ठीक करते हैं, और प्रोजेक्ट डिलीवर माना जाता है। अगर आप ${v.accept} दिनों के अंदर कुछ नहीं बताते, तो प्रोजेक्ट स्वीकार किया हुआ माना जाता है।`,
              'अंतिम भुगतान डिलीवरी पर देय है। 15 दिन के मुफ़्त बग फ़िक्स डिलीवरी की तारीख से शुरू होते हैं।',
            ],
          },
        ],
      },
      {
        h: '9. बदलाव और सुधार',
        blocks: [
          {
            ul: [
              'हर प्रोजेक्ट में बनाते समय 2 राउंड के बदलाव शामिल हैं।',
              'डिलीवरी के बाद 15 दिनों तक हम बग मुफ़्त में ठीक करते हैं। बग वह है जो कोटेशन में तय किए अनुसार काम नहीं करता। कोई नया आइडिया या अलग डिज़ाइन बदलाव है, बग नहीं।',
              'उसके बाद, बदलावों का शुल्क हमारे <a href="/pricing#changes">प्राइसिंग पेज</a> के अनुसार लगता है, या वे केयर प्लान में शामिल होते हैं। केयर प्लान के बचे हुए एडिट अगले महीने में नहीं जुड़ते।',
            ],
          },
        ],
      },
      {
        h: '10. किसका क्या है',
        blocks: [
          {
            ul: [
              '<b>अंतिम भुगतान होने तक</b>, आपके प्रोजेक्ट के लिए बनाया गया सारा कोड, डिज़ाइन और बाकी काम SHL Solutions का होता है। प्रीव्यू हमारे अपने प्रीव्यू लिंक पर सिर्फ़ देखने के लिए शेयर किए जाते हैं। उन्हें कॉपी, प्रकाशित या कहीं और इस्तेमाल नहीं किया जा सकता।',
              '<b>अंतिम भुगतान होने पर</b>, तैयार वेबसाइट या ऐप का स्वामित्व आपको मिल जाता है। हम पूरा कोड और आपके नाम के हर अकाउंट का एक्सेस आपको सौंप देते हैं। सौंपने के बाद हम आपके प्रोजेक्ट के कोड की कोई कॉपी नहीं रखते, जब तक आप केयर प्लान न लें। उस स्थिति में हम सिर्फ़ उसकी देखभाल के लिए एक्सेस रखते हैं।',
              '<b>पहले दिन से हमेशा आपका:</b> आपका डोमेन (आपके नाम पर रजिस्टर्ड), और आपके दिए गए टेक्स्ट, फ़ोटो, लोगो और बाकी कंटेंट।',
              'अगर अंतिम भुगतान से पहले प्रोजेक्ट रद्द होता है, तो कोड और डिज़ाइन SHL Solutions के पास रहते हैं।',
              'हम अपने सामान्य बिल्डिंग ब्लॉक्स और जानकारी, जैसे कोड पैटर्न और कंपोनेंट जो आपके व्यवसाय के लिए ख़ास नहीं हैं, दूसरे प्रोजेक्ट्स में दोबारा इस्तेमाल करने का अधिकार रखते हैं।',
              'थर्ड-पार्टी टूल्स (जैसे Shopify, थीम, प्लगइन और फ़ॉन्ट) अपने-अपने लाइसेंस के तहत रहते हैं, जिन्हें आप उनके इस्तेमाल पर स्वीकार करते हैं।',
              'हम पूरा हुआ काम (स्क्रीनशॉट, लिंक और छोटा विवरण) अपने पोर्टफ़ोलियो में दिखा सकते हैं। अगर आप ऐसा नहीं चाहते, तो लिखित में बताएँ, और हम नहीं दिखाएँगे।',
            ],
          },
        ],
      },
      {
        h: '11. सौंपने के बाद',
        blocks: [
          'अगर आपके पास हमारा केयर प्लान नहीं है, तो प्रोजेक्ट सौंपने के बाद ये आपकी ज़िम्मेदारी है:',
          {
            ul: [
              'अपने पासवर्ड और अकाउंट एक्सेस को सुरक्षित रखना, और यह तय करना कि और किसे एक्सेस मिले',
              'अपने डोमेन, होस्टिंग और बाकी सेवाओं को समय पर रिन्यू करना',
              'उसके बाद साइट में बदलाव, अपडेट और सुरक्षा',
            ],
          },
          'सौंपने के बाद भी हम ख़ुशी से मदद करेंगे, हमारे प्राइसिंग पेज की दरों पर।',
        ],
      },
      {
        h: '12. आपके व्यवसाय की कानूनी ज़िम्मेदारियाँ',
        blocks: [
          'आपकी वेबसाइट पर क्या लिखा है और क्या बेचा जाता है, और आपके व्यवसाय पर लागू कानूनों का पालन करना, आपकी ज़िम्मेदारी है। इसमें आपके ग्राहकों के लिए आपकी अपनी गोपनीयता नीति और शर्तें, प्रोडक्ट और कीमत से जुड़े दावे, और आपके व्यवसाय के लिए ज़रूरी लाइसेंस या रजिस्ट्रेशन (जैसे खाने के व्यवसाय के लिए FSSAI) शामिल हैं। हम आपके लिए सामान्य पेज बना सकते हैं, लेकिन हम कानूनी सलाह नहीं देते।',
        ],
      },
      {
        h: '13. वह काम जो हम नहीं लेते',
        blocks: [
          'अगर किसी प्रोजेक्ट में कुछ भी गैर-कानूनी, धोखाधड़ी या भ्रामक दावे, जुआ, वयस्क कंटेंट, नफ़रत या उत्पीड़न, या किसी और के ब्रांड या डिज़ाइन की नकल शामिल है, तो हम उसे लेने से मना कर सकते हैं या बीच में रोक सकते हैं। इन कारणों से प्रोजेक्ट रोकने पर, पहले किए गए भुगतान वापस नहीं होंगे।',
        ],
      },
      {
        h: '14. हम कैसे काम करते हैं',
        blocks: [
          'कोड और टेक्स्ट लिखने में मदद के लिए हम AI असिस्टेंट सहित सॉफ़्टवेयर टूल्स का इस्तेमाल कर सकते हैं। हर काम आप तक पहुँचने से पहले हम ख़ुद जाँचते और टेस्ट करते हैं, और जो हम डिलीवर करते हैं उसकी ज़िम्मेदारी हमारी है।',
        ],
      },
      {
        h: '15. थर्ड-पार्टी सेवाएँ',
        blocks: [
          'आपका प्रोजेक्ट होस्टिंग प्रोवाइडर, डोमेन रजिस्ट्रार, Shopify, Razorpay या WhatsApp जैसी बाहरी सेवाओं पर निर्भर हो सकता है। हम भरोसेमंद सेवाएँ चुनते हैं, लेकिन उनकी रुकावटों, कीमतों में बदलाव या नीतियों में बदलाव के लिए हम ज़िम्मेदार नहीं हैं। अगर इनमें से किसी से आपकी साइट पर असर पड़ता है, तो हम ठीक करने में मदद करेंगे, और केयर प्लान से बाहर का काम हमारी सामान्य दरों पर होगा।',
        ],
      },
      {
        h: '16. हम क्या वादा नहीं कर सकते',
        blocks: [
          'हम हर साइट अच्छी सर्च बेसिक्स और तेज़ लोडिंग के साथ बनाते हैं, लेकिन Google रैंकिंग, विज़िटर की संख्या, पूछताछ या बिक्री की गारंटी नहीं दे सकते। ये आपके बाज़ार, आपके ऑफ़र और आपकी मार्केटिंग पर भी निर्भर करते हैं।',
        ],
      },
      {
        h: '17. हमारी ज़िम्मेदारी की सीमा',
        blocks: [
          'हम ध्यान से बनाते और टेस्ट करते हैं, लेकिन कोई भी वेबसाइट कभी भी पूरी तरह बग या डाउनटाइम से मुक्त नहीं होती। बिक्री या मुनाफ़े के नुकसान जैसे अप्रत्यक्ष नुकसान के लिए हम ज़िम्मेदार नहीं हैं। किसी भी प्रोजेक्ट के लिए हमारी कुल ज़िम्मेदारी उस प्रोजेक्ट के लिए आपके द्वारा हमें दी गई राशि तक सीमित है।',
        ],
      },
      {
        h: '18. हमारे नियंत्रण से बाहर की घटनाएँ',
        blocks: [
          'हमारे उचित नियंत्रण से बाहर की घटनाओं, जैसे प्राकृतिक आपदा, बड़े पैमाने पर इंटरनेट या बिजली की रुकावट, बीमारी, या सरकारी कार्रवाई से होने वाली देरी के लिए हम दोनों में से कोई ज़िम्मेदार नहीं है। ऐसा होने पर समय-सीमा उतने ही समय आगे बढ़ जाती है।',
        ],
      },
      {
        h: '19. गोपनीयता',
        blocks: [
          `हम आपके व्यवसाय की जानकारी, लॉगिन और ग्राहक डेटा को गोपनीय रखते हैं, सिर्फ़ आपके प्रोजेक्ट के लिए इस्तेमाल करते हैं, और काम ख़त्म होने पर एक्सेस लौटा देते हैं या हटा देते हैं। हम व्यक्तिगत डेटा कैसे संभालते हैं, यह हमारी <a href="${v.privacy}">गोपनीयता नीति</a> में बताया गया है।`,
        ],
      },
      {
        h: '20. विवाद',
        blocks: [
          'अगर कुछ गलत होता है, तो पहले हमें ईमेल करें और हम मिलकर सुलझाने की कोशिश करेंगे। ये शर्तें भारत के कानूनों के अधीन हैं, और कोई भी विवाद पालघर ज़िला, महाराष्ट्र की अदालतों में सुलझाया जाएगा।',
        ],
      },
      {
        h: '21. सामान्य',
        blocks: [
          {
            ul: [
              'आपका लिखित कोटेशन और ये शर्तें मिलकर आपके प्रोजेक्ट के लिए हमारे बीच का पूरा समझौता हैं।',
              'अगर इन शर्तों का कोई हिस्सा अमान्य पाया जाता है, तो बाकी हिस्सा लागू रहता है।',
              'अगर हम किसी शर्त को तुरंत लागू नहीं करते, तो भी हम उसे बाद में लागू कर सकते हैं।',
              'ये शर्तें अंग्रेज़ी, हिन्दी, मराठी और गुजराती में उपलब्ध हैं। अगर किसी अनुवाद और अंग्रेज़ी संस्करण में अंतर हो, तो अंग्रेज़ी संस्करण मान्य होगा।',
            ],
          },
        ],
      },
      {
        h: '22. इन शर्तों में बदलाव',
        blocks: [
          'हम समय-समय पर इन शर्तों को अपडेट कर सकते हैं। आपके प्रोजेक्ट पर वही संस्करण लागू होगा जो आपके कोटेशन स्वीकार करते समय लागू था।',
        ],
      },
    ],
    footer: [v.m],
  }),

  // ------------------------------------------------------------------ Marathi
  mr: (v) => ({
    title: 'सेवा अटी',
    description: 'SHL Solutions ची वेबसाइट वापरण्याच्या आणि आमच्या प्रोजेक्ट्सच्या अटी.',
    summary: [
      'प्रत्येक प्रोजेक्ट लेखी कोटेशनने सुरू होतो. आपण दोघेही त्याच कोटेशनचे पालन करतो.',
      `पेमेंट तीन टप्प्यांत: सुरुवातीला ${v.A}%, अर्धे काम झाल्यावर ${v.M}%, डिलिव्हरीला ${v.F}%.`,
      'शेवटचे पेमेंट होईपर्यंत कोड SHL Solutions चा असतो. त्यानंतर कोड तुमचा होतो आणि तुम्हाला सोपवला जातो.',
      'चालू खर्च (डोमेन, सर्वर, अ‍ॅप्स) प्रत्यक्ष खर्चात, तुमच्या नावावर बिल केले जातात.',
      `डिलिव्हरीनंतर सर्व काही तपासून काय चालत नाही ते सांगण्यासाठी तुमच्याकडे ${v.accept} दिवस असतात.`,
    ],
    sections: [
      {
        h: '1. या अटींबद्दल',
        blocks: [
          `SHL Solutions हा ${v.city}, भारत येथील एकल मालकीचा व्यवसाय आहे ("आम्ही"). या अटी ही वेबसाइट वापरण्याला आणि आम्ही तुमच्यासाठी करत असलेल्या प्रत्येक कामाला लागू होतात. तुमच्या लेखी कोटेशनमध्ये काही वेगळे लिहिले असल्यास, त्या प्रोजेक्टसाठी कोटेशन ग्राह्य धरले जाईल.`,
        ],
      },
      {
        h: '2. ही वेबसाइट वापरणे',
        blocks: [
          'तुम्ही ही वेबसाइट वाचू आणि शेअर करू शकता. कृपया तिचे डिझाइन, मजकूर किंवा कोड स्वतःच्या वापरासाठी कॉपी करू नका, ती बिघडवण्याचा किंवा तिच्यावर जास्त लोड टाकण्याचा प्रयत्न करू नका, आणि संपर्क फॉर्मद्वारे स्पॅम पाठवू नका. वेबसाइटवरील किमती अंदाजासाठी आहेत. अंतिम किंमत तुमच्या लेखी कोटेशनमध्ये असते.',
        ],
      },
      {
        h: '3. कोटेशन आणि कामाची व्याप्ती',
        blocks: [
          {
            ul: [
              'मोफत कॉलनंतर आम्ही लेखी कोटेशन पाठवतो, ज्यात किंमत, काय समाविष्ट आहे, काय नाही, आणि वेळापत्रक असते.',
              'कोटेशन 30 दिवस वैध असते.',
              'कोटेशनमध्ये नसलेली कोणतीही गोष्ट अतिरिक्त आहे, आणि त्यावर काम सुरू करण्यापूर्वी तिची वेगळी किंमत ठरवली जाते.',
              'ठरलेल्या कामातील कोणताही बदल ईमेल किंवा WhatsApp संदेशाद्वारे लेखी निश्चित झाल्यावरच ग्राह्य धरला जातो. फोन कॉलवर बोललेली गोष्ट लेखी होईपर्यंत कामाची व्याप्ती बदलत नाही.',
            ],
          },
        ],
      },
      {
        h: '4. पेमेंट',
        blocks: [
          {
            ul: [
              `प्रोजेक्टचे पेमेंट तीन टप्प्यांत होते:<ol><li><b>${v.A}% अ‍ॅडव्हान्स</b>, काम सुरू होण्यापूर्वी</li><li><b>${v.M}% मधल्या टप्प्यावर</b>, डिझाइन मंजूर होऊन काम सुरू असताना</li><li><b>${v.F}% डिलिव्हरीला</b>, कोड आणि अकाउंट्स सोपवण्यापूर्वी आणि साइट लाइव्ह होण्यापूर्वी</li></ol>उदाहरणार्थ, ${v.ex} च्या प्रोजेक्टवर: सुरुवातीला ${v.exA}, मधल्या टप्प्यावर ${v.exM}, आणि डिलिव्हरीला ${v.exF}.`,
              'केअर प्लॅनचे पेमेंट दर महिन्याला आगाऊ, किंवा वर्षभराचे एकदम आगाऊ (10 महिन्यांच्या किमतीत 12 महिने) होते.',
              'डोमेन, होस्टिंग, सर्वर, डेटाबेस, ईमेल, Shopify किंवा पेमेंट गेटवे फी यांसारखे चालू खर्च तुम्ही प्रत्यक्ष खर्चात देता. शक्य असेल तिथे ही अकाउंट्स तुमच्या नावावर उघडली जातात.',
              'पेमेंट उशिरा झाल्यास, प्रत्येक डिलिव्हरी तारीख किमान तेवढेच दिवस पुढे जाते, आणि आम्ही सांगितलेली लाँच तारीख लागू राहत नाही.',
              'पेमेंट 15 दिवसांपेक्षा जास्त उशिरा झाल्यास, पेमेंट होईपर्यंत आम्ही काम किंवा केअर सेवा थांबवू शकतो.',
              'SHL Solutions ने GST नोंदणी केल्यास, कायद्यानुसार आमच्या किमतींवर GST लावला जाईल, आणि तो तुमच्या कोटेशनमध्ये दाखवला जाईल.',
            ],
          },
        ],
      },
      {
        h: '5. रद्द करणे आणि परतावा',
        blocks: [
          {
            ul: [
              'काम सुरू होण्यापूर्वी तुम्ही रद्द केल्यास, आम्ही तुमचा संपूर्ण अ‍ॅडव्हान्स परत करू.',
              `काम सुरू झाल्यानंतर अ‍ॅडव्हान्स परत मिळत नाही, कारण त्यात आधीच खर्च झालेला वेळ येतो. उदाहरणार्थ, ${v.ex} चा प्रोजेक्ट काम सुरू झाल्यानंतर रद्द झाल्यास, दिलेला ${v.exA} चा अ‍ॅडव्हान्स परत मिळणार नाही.`,
              'पुढच्या टप्प्यांसाठी केलेली पेमेंट्सही परत मिळत नाहीत, आणि काम SHL Solutions कडेच राहते.',
              'केअर प्लॅन 30 दिवसांच्या नोटिसने रद्द करता येतात. आधीच पैसे दिलेल्या महिन्यांचा परतावा मिळत नाही.',
            ],
          },
        ],
      },
      {
        h: '6. तुमची जबाबदारी',
        blocks: [
          {
            ul: [
              'आवश्यक कंटेंट (मजकूर, फोटो, लोगो, प्रॉडक्टची माहिती) वेळेवर पाठवा.',
              'फक्त तोच कंटेंट पाठवा जो वापरण्याचा तुम्हाला हक्क आहे. फोटो आणि मजकुराच्या कॉपीराइटसह त्याची जबाबदारी तुमची आहे.',
              'प्रीव्ह्यू पाहा आणि योग्य वेळेत तुमचा अभिप्राय कळवा.',
            ],
          },
          'कंटेंट किंवा अभिप्राय उशिरा आल्यास, वेळापत्रकही तेवढेच पुढे जाते.',
        ],
      },
      {
        h: '7. प्रोजेक्ट थांबल्यास',
        blocks: [
          {
            ul: [
              `<b>${v.pause} दिवसांपर्यंत</b> आम्हाला तुमच्याकडून उत्तर, किंवा आवश्यक कंटेंट किंवा अभिप्राय मिळाला नाही, तर प्रोजेक्ट थांबवला जातो आणि आमच्या वेळापत्रकातील त्याची जागा मोकळी केली जाते.`,
              `<b>${v.close} दिवसांपर्यंत</b> उत्तर न मिळाल्यास प्रोजेक्ट बंद केला जातो. तोपर्यंत झालेल्या कामाचे पेमेंट देय होते, आणि ते होईपर्यंत काम SHL Solutions कडेच राहते.`,
              'बंद झालेला प्रोजेक्ट पुन्हा सुरू करण्यासाठी आम्ही नवे कोटेशन आणि नवे वेळापत्रक पाठवू.',
            ],
          },
        ],
      },
      {
        h: '8. डिलिव्हरी आणि स्वीकृती',
        blocks: [
          {
            ul: [
              `काम तयार झाल्यावर आम्ही ते अंतिम तपासणीसाठी तुमच्याशी शेअर करतो. त्यानंतर कोटेशनप्रमाणे काय नीट चालत नाही ते सांगण्यासाठी तुमच्याकडे <b>${v.accept} दिवस</b> असतात.`,
              `आम्ही त्या गोष्टी दुरुस्त करतो, आणि प्रोजेक्ट डिलिव्हर झाल्याचे मानले जाते. ${v.accept} दिवसांत तुम्ही काहीच कळवले नाही, तर प्रोजेक्ट स्वीकारल्याचे मानले जाते.`,
              'शेवटचे पेमेंट डिलिव्हरीला देय असते. 15 दिवसांचे मोफत बग फिक्स डिलिव्हरीच्या तारखेपासून सुरू होतात.',
            ],
          },
        ],
      },
      {
        h: '9. बदल आणि दुरुस्त्या',
        blocks: [
          {
            ul: [
              'प्रत्येक प्रोजेक्टमध्ये काम सुरू असताना 2 फेऱ्यांचे बदल समाविष्ट आहेत.',
              'डिलिव्हरीनंतर 15 दिवस आम्ही बग मोफत दुरुस्त करतो. बग म्हणजे कोटेशनमध्ये ठरल्याप्रमाणे न चालणारी गोष्ट. नवी कल्पना किंवा वेगळे डिझाइन हा बदल आहे, बग नाही.',
              'त्यानंतर, बदलांचे शुल्क आमच्या <a href="/pricing#changes">किंमत पानावर</a> दिल्याप्रमाणे लागते, किंवा ते केअर प्लॅनमध्ये समाविष्ट असतात. केअर प्लॅनमधील न वापरलेले एडिट पुढच्या महिन्यात जमा होत नाहीत.',
            ],
          },
        ],
      },
      {
        h: '10. कोणाचे काय',
        blocks: [
          {
            ul: [
              '<b>शेवटचे पेमेंट होईपर्यंत</b>, तुमच्या प्रोजेक्टसाठी तयार केलेला सर्व कोड, डिझाइन आणि इतर काम SHL Solutions च्या मालकीचे असते. प्रीव्ह्यू आमच्या स्वतःच्या प्रीव्ह्यू लिंकवर फक्त पाहण्यासाठी शेअर केले जातात. ते कॉपी, प्रकाशित किंवा इतरत्र वापरता येत नाहीत.',
              '<b>शेवटचे पेमेंट झाल्यावर</b>, तयार वेबसाइट किंवा अ‍ॅपची मालकी तुमच्याकडे येते. आम्ही संपूर्ण कोड आणि तुमच्या नावावरील प्रत्येक अकाउंटचा अ‍ॅक्सेस तुम्हाला सोपवतो. सोपवल्यानंतर आम्ही तुमच्या प्रोजेक्टच्या कोडची कोणतीही प्रत ठेवत नाही, जोपर्यंत तुम्ही केअर प्लॅन घेत नाही. तेव्हा फक्त देखभालीसाठी आम्ही अ‍ॅक्सेस ठेवतो.',
              '<b>पहिल्या दिवसापासून कायम तुमचे:</b> तुमचे डोमेन (तुमच्या नावावर नोंदणीकृत), आणि तुम्ही दिलेला मजकूर, फोटो, लोगो आणि इतर कंटेंट.',
              'शेवटच्या पेमेंटपूर्वी प्रोजेक्ट रद्द झाल्यास, कोड आणि डिझाइन SHL Solutions कडेच राहतात.',
              'तुमच्या व्यवसायासाठी विशेष नसलेले आमचे सामान्य बिल्डिंग ब्लॉक्स आणि ज्ञान, जसे कोड पॅटर्न आणि कंपोनंट, इतर प्रोजेक्ट्समध्ये पुन्हा वापरण्याचा हक्क आम्ही राखून ठेवतो.',
              'थर्ड-पार्टी टूल्स (जसे Shopify, थीम, प्लगइन आणि फॉन्ट) त्यांच्या स्वतःच्या परवान्यांखाली राहतात, जे त्यांचा वापर केल्यावर तुम्ही स्वीकारता.',
              'पूर्ण झालेले काम (स्क्रीनशॉट, लिंक आणि छोटे वर्णन) आम्ही आमच्या पोर्टफोलिओमध्ये दाखवू शकतो. तुम्हाला ते नको असल्यास लेखी कळवा, आणि आम्ही ते दाखवणार नाही.',
            ],
          },
        ],
      },
      {
        h: '11. सोपवल्यानंतर',
        blocks: [
          'तुमच्याकडे आमचा केअर प्लॅन नसल्यास, प्रोजेक्ट सोपवल्यानंतर या गोष्टी तुमची जबाबदारी आहेत:',
          {
            ul: [
              'तुमचे पासवर्ड आणि अकाउंट अ‍ॅक्सेस सुरक्षित ठेवणे, आणि आणखी कोणाला अ‍ॅक्सेस द्यायचा ते ठरवणे',
              'तुमचे डोमेन, होस्टिंग आणि इतर सेवा वेळेवर रिन्यू करणे',
              'त्यानंतर साइटमधील बदल, अपडेट आणि सुरक्षा',
            ],
          },
          'सोपवल्यानंतरही आम्ही आनंदाने मदत करू, आमच्या किंमत पानावरील दरांनुसार.',
        ],
      },
      {
        h: '12. तुमच्या व्यवसायाच्या कायदेशीर जबाबदाऱ्या',
        blocks: [
          'तुमच्या वेबसाइटवर काय लिहिले आहे आणि काय विकले जाते, आणि तुमच्या व्यवसायाला लागू असलेल्या कायद्यांचे पालन करणे, ही तुमची जबाबदारी आहे. यात तुमच्या ग्राहकांसाठी तुमचे स्वतःचे गोपनीयता धोरण आणि अटी, प्रॉडक्ट आणि किमतीबद्दलचे दावे, आणि तुमच्या व्यवसायासाठी आवश्यक परवाने किंवा नोंदण्या (उदा. खाद्य व्यवसायासाठी FSSAI) येतात. आम्ही तुमच्यासाठी सामान्य पाने तयार करू शकतो, पण आम्ही कायदेशीर सल्ला देत नाही.',
        ],
      },
      {
        h: '13. आम्ही न घेणारी कामे',
        blocks: [
          'एखाद्या प्रोजेक्टमध्ये बेकायदेशीर काहीही, फसवणूक किंवा दिशाभूल करणारे दावे, जुगार, प्रौढ कंटेंट, द्वेष किंवा छळ, किंवा दुसऱ्याच्या ब्रँड किंवा डिझाइनची नक्कल असल्यास, आम्ही तो नाकारू शकतो किंवा मध्येच थांबवू शकतो. या कारणांमुळे प्रोजेक्ट थांबवल्यास, आधी केलेली पेमेंट्स परत मिळणार नाहीत.',
        ],
      },
      {
        h: '14. आम्ही कसे काम करतो',
        blocks: [
          'कोड आणि मजकूर लिहिण्यासाठी मदत म्हणून आम्ही AI असिस्टंटसह सॉफ्टवेअर टूल्स वापरू शकतो. प्रत्येक काम तुमच्यापर्यंत पोहोचण्यापूर्वी आम्ही स्वतः तपासतो आणि टेस्ट करतो, आणि आम्ही जे डिलिव्हर करतो त्याची जबाबदारी आमची आहे.',
        ],
      },
      {
        h: '15. थर्ड-पार्टी सेवा',
        blocks: [
          'तुमचा प्रोजेक्ट होस्टिंग प्रोव्हायडर, डोमेन रजिस्ट्रार, Shopify, Razorpay किंवा WhatsApp यांसारख्या बाहेरील सेवांवर अवलंबून असू शकतो. आम्ही विश्वासार्ह सेवा निवडतो, पण त्यांच्या बंद पडण्याला, किमतीतील बदलांना किंवा धोरणातील बदलांना आम्ही जबाबदार नाही. त्यांपैकी एखाद्यामुळे तुमच्या साइटवर परिणाम झाल्यास, आम्ही दुरुस्त करण्यात मदत करू, आणि केअर प्लॅनबाहेरचे काम आमच्या नेहमीच्या दरांनुसार होईल.',
        ],
      },
      {
        h: '16. आम्ही काय वचन देऊ शकत नाही',
        blocks: [
          'आम्ही प्रत्येक साइट चांगल्या सर्च बेसिक्स आणि जलद लोडिंगसह बनवतो, पण Google रँकिंग, भेट देणाऱ्यांची संख्या, चौकशी किंवा विक्री याची हमी देऊ शकत नाही. त्या तुमच्या बाजारपेठेवर, तुमच्या ऑफरवर आणि तुमच्या मार्केटिंगवरही अवलंबून असतात.',
        ],
      },
      {
        h: '17. आमच्या जबाबदारीची मर्यादा',
        blocks: [
          'आम्ही काळजीपूर्वक बनवतो आणि टेस्ट करतो, पण कोणतीही वेबसाइट कधीही पूर्णपणे बग किंवा डाउनटाइमशिवाय नसते. विक्री किंवा नफ्याचे नुकसान यांसारख्या अप्रत्यक्ष नुकसानीसाठी आम्ही जबाबदार नाही. कोणत्याही प्रोजेक्टसाठी आमची एकूण जबाबदारी त्या प्रोजेक्टसाठी तुम्ही आम्हाला दिलेल्या रकमेपर्यंत मर्यादित आहे.',
        ],
      },
      {
        h: '18. आमच्या नियंत्रणाबाहेरील घटना',
        blocks: [
          'नैसर्गिक आपत्ती, मोठ्या प्रमाणावर इंटरनेट किंवा वीज खंडित होणे, आजारपण, किंवा सरकारी कारवाई यांसारख्या आमच्या वाजवी नियंत्रणाबाहेरील घटनांमुळे होणाऱ्या विलंबासाठी आपल्यापैकी कोणीही जबाबदार नाही. असे झाल्यास, वेळापत्रक गेलेल्या वेळेइतके पुढे जाते.',
        ],
      },
      {
        h: '19. गोपनीयता',
        blocks: [
          `आम्ही तुमच्या व्यवसायाची माहिती, लॉगिन आणि ग्राहक डेटा गोपनीय ठेवतो, फक्त तुमच्या प्रोजेक्टसाठी वापरतो, आणि काम संपल्यावर अ‍ॅक्सेस परत करतो किंवा हटवतो. आम्ही वैयक्तिक डेटा कसा हाताळतो हे आमच्या <a href="${v.privacy}">गोपनीयता धोरणात</a> सांगितले आहे.`,
        ],
      },
      {
        h: '20. वाद',
        blocks: [
          'काही चुकल्यास, आधी आम्हाला ईमेल करा आणि आपण मिळून ते सोडवण्याचा प्रयत्न करू. या अटी भारताच्या कायद्यांनुसार आहेत, आणि कोणताही वाद पालघर जिल्हा, महाराष्ट्र येथील न्यायालयांत सोडवला जाईल.',
        ],
      },
      {
        h: '21. सर्वसाधारण',
        blocks: [
          {
            ul: [
              'तुमचे लेखी कोटेशन आणि या अटी मिळून तुमच्या प्रोजेक्टसाठी आपल्यातील संपूर्ण करार आहेत.',
              'या अटींचा एखादा भाग अवैध ठरल्यास, उरलेला भाग लागू राहतो.',
              'आम्ही एखादी अट लगेच लागू केली नाही, तरी आम्ही ती नंतर लागू करू शकतो.',
              'या अटी इंग्रजी, हिंदी, मराठी आणि गुजराती भाषेत उपलब्ध आहेत. एखाद्या भाषांतरात आणि इंग्रजी आवृत्तीत फरक असल्यास, इंग्रजी आवृत्ती ग्राह्य धरली जाईल.',
            ],
          },
        ],
      },
      {
        h: '22. या अटींमधील बदल',
        blocks: [
          'आम्ही वेळोवेळी या अटी अपडेट करू शकतो. तुमच्या प्रोजेक्टला तुम्ही कोटेशन स्वीकारले तेव्हा लागू असलेली आवृत्ती लागू होईल.',
        ],
      },
    ],
    footer: [v.m],
  }),

  // ----------------------------------------------------------------- Gujarati
  gu: (v) => ({
    title: 'સેવાની શરતો',
    description: 'SHL Solutionsની વેબસાઇટ વાપરવાની અને અમારા પ્રોજેક્ટ્સની શરતો.',
    summary: [
      'દરેક પ્રોજેક્ટ લેખિત ક્વોટેશનથી શરૂ થાય છે. આપણે બંને એ જ ક્વોટેશનનું પાલન કરીએ છીએ.',
      `ચુકવણી ત્રણ હપ્તામાં: શરૂઆતમાં ${v.A}%, અડધું કામ થાય ત્યારે ${v.M}%, ડિલિવરી વખતે ${v.F}%.`,
      'છેલ્લી ચુકવણી સુધી કોડ SHL Solutionsનો રહે છે. ત્યાર પછી કોડ તમારો છે અને તમને સોંપી દેવામાં આવે છે.',
      'ચાલુ ખર્ચ (ડોમેન, સર્વર, ઍપ્સ) ખરેખરના ખર્ચે, તમારા નામે બિલ કરવામાં આવે છે.',
      `ડિલિવરી પછી બધું તપાસીને શું બરાબર નથી ચાલતું તે જણાવવા માટે તમારી પાસે ${v.accept} દિવસ હોય છે.`,
    ],
    sections: [
      {
        h: '1. આ શરતો વિશે',
        blocks: [
          `SHL Solutions ${v.city}, ભારતમાં આવેલો એકમાલિકીનો વ્યવસાય છે ("અમે"). આ શરતો આ વેબસાઇટના ઉપયોગ અને અમે તમારા માટે કરીએ તે દરેક કામ પર લાગુ પડે છે. જો તમારા લેખિત ક્વોટેશનમાં કંઈ અલગ લખ્યું હોય, તો તે પ્રોજેક્ટ માટે ક્વોટેશન માન્ય ગણાશે.`,
        ],
      },
      {
        h: '2. આ વેબસાઇટનો ઉપયોગ',
        blocks: [
          'તમે આ વેબસાઇટ વાંચી અને શેર કરી શકો છો. કૃપા કરીને તેની ડિઝાઇન, લખાણ કે કોડ તમારા ઉપયોગ માટે કૉપી ન કરો, તેને બગાડવાનો કે તેના પર વધુ લોડ નાખવાનો પ્રયાસ ન કરો, અને સંપર્ક ફોર્મ દ્વારા સ્પામ ન મોકલો. વેબસાઇટ પરની કિંમતો અંદાજ માટે છે. અંતિમ કિંમત તમારા લેખિત ક્વોટેશનમાં હોય છે.',
        ],
      },
      {
        h: '3. ક્વોટેશન અને કામનો વ્યાપ',
        blocks: [
          {
            ul: [
              'મફત કૉલ પછી અમે લેખિત ક્વોટેશન મોકલીએ છીએ, જેમાં કિંમત, શું સામેલ છે, શું નથી, અને સમયમર્યાદા હોય છે.',
              'ક્વોટેશન 30 દિવસ માટે માન્ય છે.',
              'ક્વોટેશનમાં ન લખેલી કોઈપણ બાબત વધારાની છે, અને તેના પર કામ શરૂ કરતાં પહેલાં તેની અલગ કિંમત નક્કી થાય છે.',
              'નક્કી થયેલા કામમાં કોઈપણ ફેરફાર ઈમેલ કે WhatsApp સંદેશ દ્વારા લેખિતમાં પાકો થાય ત્યારે જ માન્ય ગણાય છે. ફોન કૉલ પર કહેલી વાત લેખિતમાં ન થાય ત્યાં સુધી કામનો વ્યાપ બદલાતો નથી.',
            ],
          },
        ],
      },
      {
        h: '4. ચુકવણી',
        blocks: [
          {
            ul: [
              `પ્રોજેક્ટની ચુકવણી ત્રણ હપ્તામાં થાય છે:<ol><li><b>${v.A}% એડવાન્સ</b>, કામ શરૂ થતાં પહેલાં</li><li><b>${v.M}% અડધે રસ્તે</b>, જ્યારે ડિઝાઇન મંજૂર થઈ જાય અને કામ ચાલુ હોય</li><li><b>${v.F}% ડિલિવરી વખતે</b>, કોડ અને એકાઉન્ટ્સ સોંપતાં પહેલાં અને સાઇટ લાઇવ થતાં પહેલાં</li></ol>ઉદાહરણ તરીકે, ${v.ex}ના પ્રોજેક્ટ પર: શરૂઆતમાં ${v.exA}, અડધે રસ્તે ${v.exM}, અને ડિલિવરી વખતે ${v.exF}.`,
              'કેર પ્લાનની ચુકવણી દર મહિને અગાઉથી, અથવા આખા વર્ષની એકસાથે અગાઉથી (10 મહિનાની કિંમતમાં 12 મહિના) થાય છે.',
              'ડોમેન, હોસ્ટિંગ, સર્વર, ડેટાબેઝ, ઈમેલ, Shopify કે પેમેન્ટ ગેટવે ફી જેવા ચાલુ ખર્ચ તમે ખરેખરના ખર્ચે ચૂકવો છો. શક્ય હોય ત્યાં આ એકાઉન્ટ્સ તમારા નામે ખોલવામાં આવે છે.',
              'જો ચુકવણી મોડી થાય, તો દરેક ડિલિવરી તારીખ ઓછામાં ઓછા એટલા જ દિવસ મોડી થાય છે, અને અમે આપેલી લૉન્ચ તારીખ લાગુ રહેતી નથી.',
              'જો ચુકવણી 15 દિવસથી વધુ મોડી થાય, તો ચુકવણી ન થાય ત્યાં સુધી અમે કામ કે કેર સેવાઓ અટકાવી શકીએ છીએ.',
              'જો SHL Solutions GST માટે નોંધણી કરાવે, તો કાયદા મુજબ અમારી કિંમતો પર GST ઉમેરાશે, અને તે તમારા ક્વોટેશનમાં બતાવવામાં આવશે.',
            ],
          },
        ],
      },
      {
        h: '5. રદ કરવું અને રિફંડ',
        blocks: [
          {
            ul: [
              'જો તમે કામ શરૂ થતાં પહેલાં રદ કરો, તો અમે તમારો પૂરો એડવાન્સ પાછો આપીશું.',
              `કામ શરૂ થયા પછી એડવાન્સ પાછો મળતો નથી, કારણ કે તેમાં ખર્ચાયેલો સમય આવરી લેવાય છે. ઉદાહરણ તરીકે, જો ${v.ex}નો પ્રોજેક્ટ કામ શરૂ થયા પછી રદ થાય, તો ચૂકવેલો ${v.exA}નો એડવાન્સ પાછો મળશે નહીં.`,
              'પછીના તબક્કાઓ માટે કરેલી ચુકવણીઓ પણ પાછી મળતી નથી, અને કામ SHL Solutions પાસે જ રહે છે.',
              'કેર પ્લાન 30 દિવસની નોટિસથી રદ કરી શકાય છે. ચૂકવાઈ ગયેલા મહિનાઓનું રિફંડ મળતું નથી.',
            ],
          },
        ],
      },
      {
        h: '6. તમારી જવાબદારી',
        blocks: [
          {
            ul: [
              'જરૂરી કન્ટેન્ટ (લખાણ, ફોટા, લોગો, પ્રોડક્ટની વિગતો) સમયસર મોકલો.',
              'ફક્ત એ જ કન્ટેન્ટ મોકલો જે વાપરવાનો તમને હક છે. ફોટા અને લખાણના કૉપીરાઇટ સહિત તેની જવાબદારી તમારી છે.',
              'પ્રીવ્યૂ જુઓ અને યોગ્ય સમયમાં તમારો પ્રતિભાવ મોકલો.',
            ],
          },
          'જો કન્ટેન્ટ કે પ્રતિભાવ મોડો આવે, તો સમયમર્યાદા પણ એટલી જ લંબાય છે.',
        ],
      },
      {
        h: '7. જો પ્રોજેક્ટ અટકી જાય',
        blocks: [
          {
            ul: [
              `જો <b>${v.pause} દિવસ</b> સુધી અમને તમારો કોઈ જવાબ, કે જરૂરી કન્ટેન્ટ કે પ્રતિભાવ ન મળે, તો પ્રોજેક્ટ અટકાવી દેવામાં આવે છે અને અમારા શેડ્યૂલમાં તેની જગ્યા છોડી દેવામાં આવે છે.`,
              `<b>${v.close} દિવસ</b> સુધી કોઈ જવાબ ન મળે તો પ્રોજેક્ટ બંધ કરી દેવામાં આવે છે. ત્યાં સુધી થયેલા કામની ચુકવણી ચૂકવવાપાત્ર બને છે, અને તે ન થાય ત્યાં સુધી કામ SHL Solutions પાસે રહે છે.`,
              'બંધ પ્રોજેક્ટ ફરી શરૂ કરવા માટે અમે નવું ક્વોટેશન અને નવી સમયમર્યાદા મોકલીશું.',
            ],
          },
        ],
      },
      {
        h: '8. ડિલિવરી અને સ્વીકૃતિ',
        blocks: [
          {
            ul: [
              `કામ તૈયાર થાય ત્યારે અમે તે અંતિમ તપાસ માટે તમારી સાથે શેર કરીએ છીએ. પછી ક્વોટેશન મુજબ શું બરાબર કામ નથી કરતું તે જણાવવા માટે તમારી પાસે <b>${v.accept} દિવસ</b> હોય છે.`,
              `અમે એ બાબતો સુધારીએ છીએ, અને પ્રોજેક્ટ ડિલિવર થયેલો ગણાય છે. જો તમે ${v.accept} દિવસમાં કંઈ ન જણાવો, તો પ્રોજેક્ટ સ્વીકારાયેલો ગણાય છે.`,
              'છેલ્લી ચુકવણી ડિલિવરી વખતે ચૂકવવાની રહે છે. 15 દિવસના મફત બગ ફિક્સ ડિલિવરીની તારીખથી શરૂ થાય છે.',
            ],
          },
        ],
      },
      {
        h: '9. ફેરફાર અને સુધારા',
        blocks: [
          {
            ul: [
              'દરેક પ્રોજેક્ટમાં બનાવતી વખતે 2 રાઉન્ડના ફેરફાર સામેલ છે.',
              'ડિલિવરી પછી 15 દિવસ સુધી અમે બગ મફતમાં સુધારીએ છીએ. બગ એટલે ક્વોટેશનમાં નક્કી થયા મુજબ કામ ન કરતી બાબત. નવો વિચાર કે અલગ ડિઝાઇન ફેરફાર છે, બગ નહીં.',
              'ત્યાર પછી, ફેરફારોનો ચાર્જ અમારા <a href="/pricing#changes">પ્રાઇસિંગ પેજ</a> મુજબ લાગે છે, અથવા તે કેર પ્લાનમાં સામેલ હોય છે. કેર પ્લાનના ન વપરાયેલા એડિટ પછીના મહિનામાં ઉમેરાતા નથી.',
            ],
          },
        ],
      },
      {
        h: '10. શું કોનું છે',
        blocks: [
          {
            ul: [
              '<b>છેલ્લી ચુકવણી થાય ત્યાં સુધી</b>, તમારા પ્રોજેક્ટ માટે બનાવેલો બધો કોડ, ડિઝાઇન અને બીજું કામ SHL Solutionsની માલિકીનું છે. પ્રીવ્યૂ અમારી પોતાની પ્રીવ્યૂ લિંક પર ફક્ત જોવા માટે શેર કરવામાં આવે છે. તેને કૉપી, પ્રકાશિત કે બીજે ક્યાંય વાપરી શકાતા નથી.',
              '<b>છેલ્લી ચુકવણી થાય ત્યારે</b>, તૈયાર વેબસાઇટ કે ઍપની માલિકી તમને મળે છે. અમે આખો કોડ અને તમારા નામના દરેક એકાઉન્ટનો ઍક્સેસ તમને સોંપીએ છીએ. સોંપ્યા પછી અમે તમારા પ્રોજેક્ટના કોડની કોઈ નકલ રાખતા નથી, સિવાય કે તમે કેર પ્લાન લો. ત્યારે ફક્ત જાળવણી માટે અમે ઍક્સેસ રાખીએ છીએ.',
              '<b>પહેલા દિવસથી હંમેશાં તમારું:</b> તમારું ડોમેન (તમારા નામે નોંધાયેલું), અને તમે આપેલું લખાણ, ફોટા, લોગો અને બીજું કન્ટેન્ટ.',
              'જો છેલ્લી ચુકવણી પહેલાં પ્રોજેક્ટ રદ થાય, તો કોડ અને ડિઝાઇન SHL Solutions પાસે જ રહે છે.',
              'તમારા વ્યવસાય માટે ખાસ ન હોય તેવા અમારા સામાન્ય બિલ્ડિંગ બ્લૉક્સ અને જ્ઞાન, જેમ કે કોડ પેટર્ન અને કમ્પોનન્ટ, બીજા પ્રોજેક્ટ્સમાં ફરી વાપરવાનો હક અમે રાખીએ છીએ.',
              'થર્ડ-પાર્ટી ટૂલ્સ (જેમ કે Shopify, થીમ, પ્લગઇન અને ફોન્ટ) તેમના પોતાના લાઇસન્સ હેઠળ રહે છે, જે તેમનો ઉપયોગ થાય ત્યારે તમે સ્વીકારો છો.',
              'અમે પૂરું થયેલું કામ (સ્ક્રીનશૉટ, લિંક અને ટૂંકું વર્ણન) અમારા પોર્ટફોલિયોમાં બતાવી શકીએ છીએ. જો તમે તે ન ઇચ્છતા હો, તો લેખિતમાં જણાવો, અને અમે નહીં બતાવીએ.',
            ],
          },
        ],
      },
      {
        h: '11. સોંપ્યા પછી',
        blocks: [
          'જો તમારી પાસે અમારો કેર પ્લાન ન હોય, તો પ્રોજેક્ટ સોંપ્યા પછી આ બાબતો તમારી જવાબદારી છે:',
          {
            ul: [
              'તમારા પાસવર્ડ અને એકાઉન્ટ ઍક્સેસ સુરક્ષિત રાખવા, અને બીજા કોને ઍક્સેસ આપવો તે નક્કી કરવું',
              'તમારું ડોમેન, હોસ્ટિંગ અને બીજી સેવાઓ સમયસર રિન્યૂ કરવી',
              'ત્યાર પછી સાઇટમાં ફેરફાર, અપડેટ અને સુરક્ષા',
            ],
          },
          'સોંપ્યા પછી પણ અમે ખુશીથી મદદ કરીશું, અમારા પ્રાઇસિંગ પેજના દરે.',
        ],
      },
      {
        h: '12. તમારા વ્યવસાયની કાનૂની જવાબદારીઓ',
        blocks: [
          'તમારી વેબસાઇટ પર શું લખ્યું છે અને શું વેચાય છે, અને તમારા વ્યવસાયને લાગુ પડતા કાયદાઓનું પાલન કરવું, એ તમારી જવાબદારી છે. તેમાં તમારા ગ્રાહકો માટે તમારી પોતાની ગોપનીયતા નીતિ અને શરતો, પ્રોડક્ટ અને કિંમત વિશેના દાવા, અને તમારા વ્યવસાય માટે જરૂરી લાઇસન્સ કે નોંધણી (જેમ કે ખાદ્ય વ્યવસાય માટે FSSAI) સામેલ છે. અમે તમારા માટે સામાન્ય પેજ બનાવી શકીએ છીએ, પણ અમે કાનૂની સલાહ આપતા નથી.',
        ],
      },
      {
        h: '13. અમે ન લઈએ તેવાં કામ',
        blocks: [
          'જો કોઈ પ્રોજેક્ટમાં કંઈપણ ગેરકાયદે, છેતરપિંડી કે ગેરમાર્ગે દોરતા દાવા, જુગાર, પુખ્ત કન્ટેન્ટ, નફરત કે હેરાનગતિ, અથવા બીજા કોઈના બ્રાન્ડ કે ડિઝાઇનની નકલ હોય, તો અમે તેને નકારી શકીએ છીએ કે વચ્ચે અટકાવી શકીએ છીએ. આ કારણોસર પ્રોજેક્ટ અટકાવીએ, તો અગાઉ કરેલી ચુકવણીઓ પાછી મળશે નહીં.',
        ],
      },
      {
        h: '14. અમે કેવી રીતે કામ કરીએ છીએ',
        blocks: [
          'કોડ અને લખાણ લખવામાં મદદ માટે અમે AI આસિસ્ટન્ટ સહિતનાં સૉફ્ટવેર ટૂલ્સનો ઉપયોગ કરી શકીએ છીએ. દરેક કામ તમારા સુધી પહોંચે તે પહેલાં અમે જાતે તપાસીએ છીએ અને ટેસ્ટ કરીએ છીએ, અને અમે જે ડિલિવર કરીએ તેની જવાબદારી અમારી છે.',
        ],
      },
      {
        h: '15. થર્ડ-પાર્ટી સેવાઓ',
        blocks: [
          'તમારો પ્રોજેક્ટ હોસ્ટિંગ પ્રોવાઇડર, ડોમેન રજિસ્ટ્રાર, Shopify, Razorpay કે WhatsApp જેવી બહારની સેવાઓ પર આધાર રાખી શકે છે. અમે વિશ્વસનીય સેવાઓ પસંદ કરીએ છીએ, પણ તેમના બંધ પડવા, કિંમતમાં ફેરફાર કે નીતિમાં ફેરફાર માટે અમે જવાબદાર નથી. જો તેમાંથી કોઈને કારણે તમારી સાઇટને અસર થાય, તો અમે સુધારવામાં મદદ કરીશું, અને કેર પ્લાન બહારનું કામ અમારા સામાન્ય દરે થશે.',
        ],
      },
      {
        h: '16. અમે શું વચન નથી આપી શકતા',
        blocks: [
          'અમે દરેક સાઇટ સારી સર્ચ બેઝિક્સ અને ઝડપી લોડિંગ સાથે બનાવીએ છીએ, પણ Google રેન્કિંગ, મુલાકાતીઓની સંખ્યા, પૂછપરછ કે વેચાણની ગેરંટી આપી શકતા નથી. તે તમારા બજાર, તમારી ઑફર અને તમારા માર્કેટિંગ પર પણ આધાર રાખે છે.',
        ],
      },
      {
        h: '17. અમારી જવાબદારીની મર્યાદા',
        blocks: [
          'અમે ધ્યાનથી બનાવીએ છીએ અને ટેસ્ટ કરીએ છીએ, પણ કોઈપણ વેબસાઇટ ક્યારેય સંપૂર્ણપણે બગ કે ડાઉનટાઇમ વગરની હોતી નથી. વેચાણ કે નફાના નુકસાન જેવા પરોક્ષ નુકસાન માટે અમે જવાબદાર નથી. કોઈપણ પ્રોજેક્ટ માટે અમારી કુલ જવાબદારી તે પ્રોજેક્ટ માટે તમે અમને ચૂકવેલી રકમ સુધી મર્યાદિત છે.',
        ],
      },
      {
        h: '18. અમારા નિયંત્રણ બહારની ઘટનાઓ',
        blocks: [
          'કુદરતી આફતો, મોટા પાયે ઇન્ટરનેટ કે વીજળી ખોરવાવી, બીમારી, કે સરકારી કાર્યવાહી જેવી અમારા વાજબી નિયંત્રણ બહારની ઘટનાઓથી થતા વિલંબ માટે આપણામાંથી કોઈ જવાબદાર નથી. આવું થાય તો સમયમર્યાદા ગુમાવેલા સમય જેટલી લંબાય છે.',
        ],
      },
      {
        h: '19. ગુપ્તતા',
        blocks: [
          `અમે તમારા વ્યવસાયની માહિતી, લૉગિન અને ગ્રાહક ડેટા ખાનગી રાખીએ છીએ, ફક્ત તમારા પ્રોજેક્ટ માટે વાપરીએ છીએ, અને કામ પૂરું થાય ત્યારે ઍક્સેસ પાછો આપીએ છીએ કે કાઢી નાખીએ છીએ. અમે વ્યક્તિગત ડેટા કેવી રીતે સંભાળીએ છીએ તે અમારી <a href="${v.privacy}">ગોપનીયતા નીતિ</a>માં સમજાવ્યું છે.`,
        ],
      },
      {
        h: '20. વિવાદ',
        blocks: [
          'જો કંઈ ખોટું થાય, તો પહેલાં અમને ઈમેલ કરો અને આપણે સાથે મળીને ઉકેલવાનો પ્રયાસ કરીશું. આ શરતો ભારતના કાયદાઓ હેઠળ છે, અને કોઈપણ વિવાદ પાલઘર જિલ્લા, મહારાષ્ટ્રની અદાલતોમાં ઉકેલાશે.',
        ],
      },
      {
        h: '21. સામાન્ય',
        blocks: [
          {
            ul: [
              'તમારું લેખિત ક્વોટેશન અને આ શરતો મળીને તમારા પ્રોજેક્ટ માટે આપણી વચ્ચેનો સંપૂર્ણ કરાર છે.',
              'જો આ શરતોનો કોઈ ભાગ અમાન્ય ઠરે, તો બાકીનો ભાગ લાગુ રહે છે.',
              'જો અમે કોઈ શરત તરત લાગુ ન કરીએ, તો પણ અમે તેને પછીથી લાગુ કરી શકીએ છીએ.',
              'આ શરતો અંગ્રેજી, હિન્દી, મરાઠી અને ગુજરાતીમાં ઉપલબ્ધ છે. જો કોઈ અનુવાદ અને અંગ્રેજી આવૃત્તિ વચ્ચે ફરક હોય, તો અંગ્રેજી આવૃત્તિ માન્ય ગણાશે.',
            ],
          },
        ],
      },
      {
        h: '22. આ શરતોમાં ફેરફાર',
        blocks: [
          'અમે સમયાંતરે આ શરતો અપડેટ કરી શકીએ છીએ. તમારા પ્રોજેક્ટ પર એ આવૃત્તિ લાગુ પડશે જે તમે ક્વોટેશન સ્વીકાર્યું ત્યારે અમલમાં હતી.',
        ],
      },
    ],
    footer: [v.m],
  }),
};
