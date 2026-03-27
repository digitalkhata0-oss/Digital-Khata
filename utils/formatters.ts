
export const toBengaliNumber = (str: string | number): string => {
    const en_to_bn: { [key: string]: string } = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯', '.': '.' };
    return String(str).replace(/[0-9.]/g, (match) => en_to_bn[match]);
};

export const toDevanagariNumber = (str: string | number): string => {
    const en_to_hi: { [key: string]: string } = { '0': '०', '1': '१', '2': '२', '3': '३', '4': '४', '5': '५', '6': '६', '7': '७', '8': '८', '9': '९', '.': '.' };
    return String(str).replace(/[0-9.]/g, (match) => en_to_hi[match] || match);
};

export const numberToWordsBengali = (num: number): string => {
    if (num === 0) return 'শূন্য';
    const numStr = String(Math.floor(num));

    const getWords = (chunkStr: string): string => {
        const units = ['', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'এগারো', 'বারো', 'তেরো', 'চোদ্দ', 'পনেরো', 'ষোল', 'সতেরো', 'আঠারো', 'উনিশ', 'বিশ', 'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আঠাশ', 'উনত্রিশ', 'ত্রিশ', 'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'উনচল্লিশ', 'চল্লিশ', 'একচল্লিশ', 'বেয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'উনপঞ্চাশ', 'পঞ্চাশ', 'একান্ন', 'বায়ান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'উনষাট', 'ষাট', 'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'উনসত্তর', 'সত্তর', 'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'উনআশি', 'আশি', 'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'আটাশি', 'উননব্বই', 'নব্বই', 'একানব্বই', 'বিরানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই'];
        let n = parseInt(chunkStr, 10);
        if (n === 0) return '';
        let words = '';
        if (n >= 100) {
            words += units[Math.floor(n / 100)] + ' শত ';
            n %= 100;
        }
        if (n > 0) {
            words += units[n];
        }
        return words.trim();
    };

    if (num < 100) return getWords(numStr);
    
    const crorePart = numStr.length > 7 ? numStr.slice(0, -7) : '0';
    const restAfterCrore = numStr.length > 7 ? numStr.slice(-7) : numStr;
    const lakhPart = restAfterCrore.length > 5 ? restAfterCrore.slice(0, -5) : '0';
    const restAfterLakh = restAfterCrore.length > 5 ? restAfterCrore.slice(-5) : restAfterCrore;
    const thousandPart = restAfterLakh.length > 3 ? restAfterLakh.slice(0, -3) : '0';
    const restAfterThousand = restAfterLakh.length > 3 ? restAfterLakh.slice(-3) : restAfterLakh;
    const hundredPart = restAfterThousand;

    const result: string[] = [];
    if (parseInt(crorePart, 10) > 0) {
        result.push(numberToWordsBengali(parseInt(crorePart, 10)) + ' কোটি');
    }
    if (parseInt(lakhPart, 10) > 0) {
        result.push(getWords(lakhPart) + ' লক্ষ');
    }
    if (parseInt(thousandPart, 10) > 0) {
        result.push(getWords(thousandPart) + ' হাজার');
    }
    if (parseInt(hundredPart, 10) > 0) {
        result.push(getWords(hundredPart));
    }
    return result.join(' ').trim();
};

export const numberToWordsHindi = (num: number): string => {
    if (num === 0) return 'शून्य';
    const numStr = String(Math.floor(num));

    const getWords = (chunkStr: string): string => {
        const units = ['', 'एक', 'दो', 'तीन', 'चार', 'पांच', 'छह', 'सात', 'आठ', 'नौ', 'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस', 'बीस', 'इक्कीस', 'बाईस', 'तेइस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताइस', 'अट्ठाइस', 'उनतीस', 'तीस', 'इकतीस', 'बतीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस', 'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालिस', 'चवालिस', 'पैंतालिस', 'छियालिस', 'सैंतालिस', 'अड़तालिस', 'उनचास', 'पचास', 'इक्यावन', 'बावन', 'तिरेपन', 'चौवन', 'पचपन', 'छप्पन', 'सतावन', 'अठावन', 'उनसठ', 'साठ', 'इकसठ', 'बासठ', 'तिरसठ', 'चौसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर', 'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उन्यासी', 'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सतासी', 'अठासी', 'नवासी', 'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सतानवे', 'अठानवे', 'निन्यानवे'];
        let n = parseInt(chunkStr, 10);
        if (n === 0) return '';
        let words = '';
        if (n >= 100) {
            words += units[Math.floor(n / 100)] + ' सौ ';
            n %= 100;
        }
        if (n > 0) {
            words += units[n];
        }
        return words.trim();
    };

    if (num < 100) return getWords(numStr);
    
    const crorePart = numStr.length > 7 ? numStr.slice(0, -7) : '0';
    const restAfterCrore = numStr.length > 7 ? numStr.slice(-7) : numStr;
    const lakhPart = restAfterCrore.length > 5 ? restAfterCrore.slice(0, -5) : '0';
    const restAfterLakh = restAfterCrore.length > 5 ? restAfterCrore.slice(-5) : restAfterCrore;
    const thousandPart = restAfterLakh.length > 3 ? restAfterLakh.slice(0, -3) : '0';
    const restAfterThousand = restAfterLakh.length > 3 ? restAfterLakh.slice(-3) : restAfterLakh;
    const hundredPart = restAfterThousand;

    const result: string[] = [];
    if (parseInt(crorePart, 10) > 0) {
        result.push(numberToWordsHindi(parseInt(crorePart, 10)) + ' करोड़');
    }
    if (parseInt(lakhPart, 10) > 0) {
        result.push(getWords(lakhPart) + ' लाख');
    }
    if (parseInt(thousandPart, 10) > 0) {
        result.push(getWords(thousandPart) + ' हजार');
    }
    if (parseInt(hundredPart, 10) > 0) {
        result.push(getWords(hundredPart));
    }
    return result.join(' ').trim();
};
