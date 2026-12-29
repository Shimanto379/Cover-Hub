import type { DocumentType } from "@/lib/schemas/cover";

export interface FieldDefinition {
  key: string;
  labelEn: string;
  labelBn: string;
  placeholderEn: string;
  placeholderBn: string;
  type: "text" | "textarea" | "date";
  required?: boolean;
  optional?: boolean;
  group: "institution" | "document" | "submittedBy" | "submittedTo" | "body" | "meta";
}

export interface DocumentTypeConfig {
  type: DocumentType;
  slug: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  isAcademic: boolean;
  supportsLabIndex?: boolean;
  fields: FieldDefinition[];
}

export const DOCUMENT_TYPE_CONFIGS: Record<DocumentType, DocumentTypeConfig> = {
  assignment: {
    type: "assignment",
    slug: "assignment",
    nameEn: "Assignment Cover Page",
    nameBn: "অ্যাসাইনমেন্ট কভার পেজ",
    descriptionEn:
      "University, college, and school assignment cover pages with course, student, and teacher blocks.",
    descriptionBn:
      "বিশ্ববিদ্যালয়, কলেজ ও স্কুলের অ্যাসাইনমেন্টের জন্য কোর্স, শিক্ষার্থী ও শিক্ষকের তথ্যসহ কভার পেজ।",
    isAcademic: true,
    fields: [
      { key: "institution", labelEn: "University / Institution Name", labelBn: "প্রতিষ্ঠানের নাম", placeholderEn: "e.g., University of Dhaka", placeholderBn: "যেমন: ঢাকা বিশ্ববিদ্যালয়", type: "text", required: true, group: "institution" },
      { key: "faculty", labelEn: "Faculty Name", labelBn: "অনুষদের নাম", placeholderEn: "e.g., Faculty of Engineering & Technology", placeholderBn: "যেমন: প্রকৌশল ও প্রযুক্তি অনুষদ", type: "text", optional: true, group: "institution" },
      { key: "department", labelEn: "Department Name", labelBn: "বিভাগের নাম", placeholderEn: "e.g., Department of Computer Science & Engineering", placeholderBn: "যেমন: কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং বিভাগ", type: "text", required: true, group: "institution" },
      { key: "docBadge", labelEn: "Document Heading", labelBn: "ডকুমেন্ট শিরোনাম", placeholderEn: "ASSIGNMENT", placeholderBn: "অ্যাসাইনমেন্ট", type: "text", group: "document" },
      { key: "assignmentNumber", labelEn: "Assignment Number", labelBn: "অ্যাসাইনমেন্ট নম্বর", placeholderEn: "Assignment No. 01", placeholderBn: "অ্যাসাইনমেন্ট নং ০১", type: "text", optional: true, group: "document" },
      { key: "topic", labelEn: "Assignment Title / Topic", labelBn: "অ্যাসাইনমেন্টের বিষয়", placeholderEn: "Design & Analysis of Algorithms", placeholderBn: "অ্যালগরিদমের নকশা ও বিশ্লেষণ", type: "text", required: true, group: "document" },
      { key: "courseTitle", labelEn: "Course Title", labelBn: "কোর্সের নাম", placeholderEn: "Data Structures and Algorithms", placeholderBn: "ডেটা স্ট্রাকচার ও অ্যালগরিদম", type: "text", group: "document" },
      { key: "courseCode", labelEn: "Course Code", labelBn: "কোর্স কোড", placeholderEn: "CSE-2101", placeholderBn: "CSE-২১০১", type: "text", group: "document" },
      { key: "studentName", labelEn: "Student Name", labelBn: "শিক্ষার্থীর নাম", placeholderEn: "Md. Tariqul Islam", placeholderBn: "মো. তারিকুল ইসলাম", type: "text", required: true, group: "submittedBy" },
      { key: "studentId", labelEn: "Student ID / Roll", labelBn: "শিক্ষার্থী আইডি / রোল", placeholderEn: "2024-1-60-012", placeholderBn: "২০২৪-১-৬০-০১২", type: "text", group: "submittedBy" },
      { key: "registrationNo", labelEn: "Registration Number", labelBn: "রেজিস্ট্রেশন নম্বর", placeholderEn: "2023410592", placeholderBn: "২০২৩৪১০৫৯২", type: "text", optional: true, group: "submittedBy" },
      { key: "batch", labelEn: "Batch", labelBn: "ব্যাচ", placeholderEn: "60th", placeholderBn: "৬০তম", type: "text", optional: true, group: "submittedBy" },
      { key: "section", labelEn: "Section", labelBn: "শাখা", placeholderEn: "A", placeholderBn: "ক", type: "text", optional: true, group: "submittedBy" },
      { key: "semester", labelEn: "Semester", labelBn: "সেমিস্টার", placeholderEn: "Spring 2026", placeholderBn: "বসন্ত ২০২৬", type: "text", optional: true, group: "submittedBy" },
      { key: "session", labelEn: "Session", labelBn: "সেশন", placeholderEn: "2023–2024", placeholderBn: "২০২৩–২০২৪", type: "text", optional: true, group: "submittedBy" },
      { key: "teacherName", labelEn: "Teacher Name", labelBn: "শিক্ষকের নাম", placeholderEn: "Dr. Farhana Rahman", placeholderBn: "ড. ফারহানা রহমান", type: "text", group: "submittedTo" },
      { key: "teacherDesignation", labelEn: "Designation", labelBn: "পদবি", placeholderEn: "Associate Professor", placeholderBn: "সহযোগী অধ্যাপক", type: "text", group: "submittedTo" },
      { key: "teacherDepartment", labelEn: "Teacher's Department", labelBn: "শিক্ষকের বিভাগ", placeholderEn: "Dept. of CSE", placeholderBn: "সিএসই বিভাগ", type: "text", optional: true, group: "submittedTo" },
      { key: "submissionDate", labelEn: "Submission Date", labelBn: "জমা দেওয়ার তারিখ", placeholderEn: "2026-12-29", placeholderBn: "2026-12-29", type: "date", group: "meta" },
    ],
  },
  lab_report: {
    type: "lab_report",
    slug: "lab-report",
    nameEn: "Lab Report Cover Page",
    nameBn: "ল্যাব রিপোর্ট কভার পেজ",
    descriptionEn:
      "Engineering and science laboratory reports with experiment details, group members, and optional index page.",
    descriptionBn:
      "ইঞ্জিনিয়ারিং ও বিজ্ঞান ল্যাব রিপোর্টের জন্য এক্সপেরিমেন্টের তথ্য, গ্রুপ সদস্য ও ঐচ্ছিক সূচিপত্রসহ কভার পেজ।",
    isAcademic: true,
    supportsLabIndex: true,
    fields: [
      { key: "institution", labelEn: "University / Institution Name", labelBn: "প্রতিষ্ঠানের নাম", placeholderEn: "e.g., Bangladesh University of Engineering & Technology", placeholderBn: "যেমন: বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয়", type: "text", required: true, group: "institution" },
      { key: "department", labelEn: "Department Name", labelBn: "বিভাগের নাম", placeholderEn: "Department of Electrical & Electronic Engineering", placeholderBn: "তড়িৎ ও ইলেকট্রনিক কৌশল বিভাগ", type: "text", required: true, group: "institution" },
      { key: "docBadge", labelEn: "Document Heading", labelBn: "ডকুমেন্ট শিরোনাম", placeholderEn: "LAB REPORT", placeholderBn: "ল্যাব রিপোর্ট", type: "text", group: "document" },
      { key: "experimentNumber", labelEn: "Experiment Number", labelBn: "এক্সপেরিমেন্ট নম্বর", placeholderEn: "Experiment No. 03", placeholderBn: "পরীক্ষণ নং ০৩", type: "text", group: "document" },
      { key: "experimentName", labelEn: "Experiment Name", labelBn: "এক্সপেরিমেন্টের নাম", placeholderEn: "Verification of Thevenin's Theorem", placeholderBn: "থেভেনিন উপপাদ্য যাচাইকরণ", type: "text", required: true, group: "document" },
      { key: "courseTitle", labelEn: "Course Title", labelBn: "কোর্সের নাম", placeholderEn: "Electrical Circuits I Sessional", placeholderBn: "ইলেকট্রিক্যাল সার্কিটস ১ সেশনাল", type: "text", group: "document" },
      { key: "courseCode", labelEn: "Course Code", labelBn: "কোর্স কোড", placeholderEn: "EEE-102", placeholderBn: "EEE-১০২", type: "text", group: "document" },
      { key: "labGroup", labelEn: "Lab Group", labelBn: "ল্যাব গ্রুপ", placeholderEn: "Group B-2", placeholderBn: "গ্রুপ বি-২", type: "text", optional: true, group: "submittedBy" },
      { key: "studentName", labelEn: "Student / Lead Name", labelBn: "শিক্ষার্থীর নাম", placeholderEn: "Nusrat Jahan", placeholderBn: "নুসরাত জাহান", type: "text", group: "submittedBy" },
      { key: "studentId", labelEn: "Student ID", labelBn: "শিক্ষার্থী আইডি", placeholderEn: "2106045", placeholderBn: "২১০৬০৪৫", type: "text", group: "submittedBy" },
      { key: "groupMembers", labelEn: "Group Members & IDs", labelBn: "গ্রুপ সদস্যবৃন্দ ও আইডি", placeholderEn: "1. Arif Hasan (2106041)\n2. Samira Akter (2106042)", placeholderBn: "১. আরিফ হাসান (২১০৬০৪১)\n২. সামিরা আক্তার (২১০৬০৪২)", type: "textarea", optional: true, group: "submittedBy" },
      { key: "teacherName", labelEn: "Lab Teacher Name", labelBn: "ল্যাব শিক্ষকের নাম", placeholderEn: "Engr. Mahmudul Hasan", placeholderBn: "প্রকৌশলী মাহমুদুল হাসান", type: "text", group: "submittedTo" },
      { key: "teacherDesignation", labelEn: "Designation", labelBn: "পদবি", placeholderEn: "Lecturer", placeholderBn: "প্রভাষক", type: "text", group: "submittedTo" },
      { key: "experimentDate", labelEn: "Date of Experiment", labelBn: "পরীক্ষণের তারিখ", placeholderEn: "2026-12-20", placeholderBn: "2026-12-20", type: "date", group: "meta" },
      { key: "submissionDate", labelEn: "Date of Submission", labelBn: "জমা দেওয়ার তারিখ", placeholderEn: "2026-12-29", placeholderBn: "2026-12-29", type: "date", group: "meta" },
    ],
  },
  project: {
    type: "project",
    slug: "project",
    nameEn: "Project Report Cover Page",
    nameBn: "প্রজেক্ট রিপোর্ট কভার পেজ",
    descriptionEn:
      "Academic and engineering project reports with team members, supervisor, and session details.",
    descriptionBn:
      "একাডেমিক ও ইঞ্জিনিয়ারিং প্রজেক্ট রিপোর্টের জন্য টিম সদস্য, সুপারভাইজার ও সেশনসহ কভার পেজ।",
    isAcademic: true,
    fields: [
      { key: "institution", labelEn: "Institution Name", labelBn: "প্রতিষ্ঠানের নাম", placeholderEn: "Rajshahi University of Engineering & Technology", placeholderBn: "রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়", type: "text", required: true, group: "institution" },
      { key: "department", labelEn: "Department Name", labelBn: "বিভাগের নাম", placeholderEn: "Department of Computer Science & Engineering", placeholderBn: "কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং বিভাগ", type: "text", group: "institution" },
      { key: "docBadge", labelEn: "Document Heading", labelBn: "ডকুমেন্ট শিরোনাম", placeholderEn: "PROJECT REPORT", placeholderBn: "প্রজেক্ট রিপোর্ট", type: "text", group: "document" },
      { key: "topic", labelEn: "Project Title", labelBn: "প্রজেক্টের শিরোনাম", placeholderEn: "Smart Campus Attendance System Using RFID", placeholderBn: "আরএফআইডি ভিত্তিক স্মার্ট ক্যাম্পাস অ্যাটেনডেন্স সিস্টেম", type: "text", required: true, group: "document" },
      { key: "courseTitle", labelEn: "Course / Track", labelBn: "কোর্স / ট্র্যাক", placeholderEn: "Software Engineering Project", placeholderBn: "সফটওয়্যার ইঞ্জিনিয়ারিং প্রজেক্ট", type: "text", optional: true, group: "document" },
      { key: "teamMembers", labelEn: "Team Members", labelBn: "দলের সদস্যবৃন্দ", placeholderEn: "1. Tanvir Ahmed (ID: 2003011)\n2. Sumaiya Islam (ID: 2003018)", placeholderBn: "১. তানভীর আহমেদ (আইডি: ২০০৩০১১)\n২. সুমাইয়া ইসলাম (আইডি: ২০০৩০১৮)", type: "textarea", group: "submittedBy" },
      { key: "teacherName", labelEn: "Supervisor Name", labelBn: "সুপারভাইজারের নাম", placeholderEn: "Prof. Dr. Kamrul Ahsan", placeholderBn: "অধ্যাপক ড. কামরুল আহসান", type: "text", group: "submittedTo" },
      { key: "teacherDesignation", labelEn: "Supervisor Designation", labelBn: "সুপারভাইজারের পদবি", placeholderEn: "Professor, Dept. of CSE", placeholderBn: "অধ্যাপক, সিএসই বিভাগ", type: "text", group: "submittedTo" },
      { key: "session", labelEn: "Session / Year", labelBn: "সেশন / বছর", placeholderEn: "2025–2026", placeholderBn: "২০২৫–২০২৬", type: "text", group: "meta" },
      { key: "submissionDate", labelEn: "Submission Date", labelBn: "জমা দেওয়ার তারিখ", placeholderEn: "2026-12-29", placeholderBn: "2026-12-29", type: "date", group: "meta" },
    ],
  },
  thesis: {
    type: "thesis",
    slug: "thesis",
    nameEn: "Thesis / Research Paper",
    nameBn: "থিসিস / গবেষণা পত্র",
    descriptionEn:
      "Undergraduate thesis, dissertation, and research paper title pages.",
    descriptionBn:
      "স্নাতক থিসিস, ডিসার্টেশন এবং গবেষণা পত্রের আনুষ্ঠানিক টাইটেল পেজ।",
    isAcademic: true,
    fields: [
      { key: "institution", labelEn: "University / Institution", labelBn: "বিশ্ববিদ্যালয় / প্রতিষ্ঠান", placeholderEn: "Jahangirnagar University", placeholderBn: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়", type: "text", required: true, group: "institution" },
      { key: "department", labelEn: "Department Name", labelBn: "বিভাগের নাম", placeholderEn: "Department of Economics", placeholderBn: "অর্থনীতি বিভাগ", type: "text", required: true, group: "institution" },
      { key: "docBadge", labelEn: "Document Type", labelBn: "ডকুমেন্টের ধরন", placeholderEn: "THESIS", placeholderBn: "থিসিস", type: "text", group: "document" },
      { key: "topic", labelEn: "Thesis / Research Title", labelBn: "থিসিস / গবেষণার শিরোনাম", placeholderEn: "Impact of Digital Financial Inclusion on Rural Households in Bangladesh", placeholderBn: "বাংলাদেশের গ্রামীণ পরিবারে ডিজিটাল আর্থিক অন্তর্ভুক্তির প্রভাব", type: "textarea", required: true, group: "document" },
      { key: "degree", labelEn: "Degree Statement", labelBn: "ডিগ্রির বিবরণ", placeholderEn: "Submitted in partial fulfillment of the requirements for the degree of Bachelor of Social Science (Honours)", placeholderBn: "ব্যাচেলর অব সোশ্যাল সায়েন্স (সম্মান) ডিগ্রির আংশিক পূর্ণতার জন্য উপস্থাপিত", type: "textarea", group: "document" },
      { key: "studentName", labelEn: "Author Name", labelBn: "গবেষকের নাম", placeholderEn: "Farzana Yasmin", placeholderBn: "ফারজানা ইয়াসমিন", type: "text", required: true, group: "submittedBy" },
      { key: "studentId", labelEn: "Roll / Registration No.", labelBn: "রোল / রেজিস্ট্রেশন নং", placeholderEn: "Roll: 20192045", placeholderBn: "রোল: ২০১৯২০৪৫", type: "text", group: "submittedBy" },
      { key: "teacherName", labelEn: "Supervisor Name", labelBn: "তত্ত্বাবধায়কের নাম", placeholderEn: "Dr. Ashraful Alam", placeholderBn: "ড. আশরাফুল আলম", type: "text", group: "submittedTo" },
      { key: "teacherDesignation", labelEn: "Supervisor Designation", labelBn: "পদবি", placeholderEn: "Professor", placeholderBn: "অধ্যাপক", type: "text", group: "submittedTo" },
      { key: "year", labelEn: "Year", labelBn: "বছর", placeholderEn: "2026", placeholderBn: "২০২৬", type: "text", group: "meta" },
    ],
  },
  internship_report: {
    type: "internship_report",
    slug: "internship-report",
    nameEn: "Internship Report Cover Page",
    nameBn: "ইন্টার্নশিপ রিপোর্ট কভার পেজ",
    descriptionEn:
      "Internship and industrial training reports with organization, duration, and dual supervisors.",
    descriptionBn:
      "ইন্টার্নশিপ ও ইন্ডাস্ট্রিয়াল ট্রেনিং রিপোর্টের জন্য প্রতিষ্ঠান, সময়কাল ও দুই সুপারভাইজারসহ কভার পেজ।",
    isAcademic: true,
    fields: [
      { key: "institution", labelEn: "University / Institute", labelBn: "বিশ্ববিদ্যালয় / প্রতিষ্ঠান", placeholderEn: "North South University", placeholderBn: "নর্থ সাউথ ইউনিভার্সিটি", type: "text", required: true, group: "institution" },
      { key: "department", labelEn: "Department / School", labelBn: "বিভাগ / অনুষদ", placeholderEn: "School of Business & Economics", placeholderBn: "স্কুল অব বিজনেস অ্যান্ড ইকোনমিক্স", type: "text", group: "institution" },
      { key: "docBadge", labelEn: "Document Heading", labelBn: "ডকুমেন্ট শিরোনাম", placeholderEn: "INTERNSHIP REPORT", placeholderBn: "ইন্টার্নশিপ রিপোর্ট", type: "text", group: "document" },
      { key: "topic", labelEn: "Report Title", labelBn: "রিপোর্টের শিরোনাম", placeholderEn: "Credit Risk Assessment Practices in Commercial Banking", placeholderBn: "বাণিজ্যিক ব্যাংকিংয়ে ক্রেডিট ঝুঁকি মূল্যায়ন পদ্ধতি", type: "text", required: true, group: "document" },
      { key: "organization", labelEn: "Host Organization", labelBn: "প্রতিষ্ঠানের নাম (ইন্টার্নশিপ)", placeholderEn: "BRAC Bank PLC, Head Office, Dhaka", placeholderBn: "ব্র্যাক ব্যাংক পিএলসি, প্রধান কার্যালয়, ঢাকা", type: "text", group: "document" },
      { key: "duration", labelEn: "Internship Duration", labelBn: "সময়কাল", placeholderEn: "12 Weeks (Sep 2026 – Dec 2026)", placeholderBn: "১২ সপ্তাহ (সেপ্টেম্বর ২০২৬ – ডিসেম্বর ২০২৬)", type: "text", group: "document" },
      { key: "studentName", labelEn: "Intern Name", labelBn: "ইন্টার্ন নাম", placeholderEn: "Rashedul Karim", placeholderBn: "রাশেদুল করিম", type: "text", required: true, group: "submittedBy" },
      { key: "studentId", labelEn: "Student ID", labelBn: "শিক্ষার্থী আইডি", placeholderEn: "2211456030", placeholderBn: "২২১১৪৫৬০৩০", type: "text", group: "submittedBy" },
      { key: "teacherName", labelEn: "Academic Supervisor", labelBn: "একাডেমিক সুপারভাইজার", placeholderEn: "Dr. Nafisa Chowdhury, Assistant Professor", placeholderBn: "ড. নাফিসা চৌধুরী, সহকারী অধ্যাপক", type: "text", group: "submittedTo" },
      { key: "industrySupervisor", labelEn: "Industry Supervisor", labelBn: "ইন্ডাস্ট্রি সুপারভাইজার", placeholderEn: "Tariq Ahmed, Senior Manager", placeholderBn: "তারিক আহমেদ, সিনিয়র ম্যানেজার", type: "text", group: "submittedTo" },
      { key: "submissionDate", labelEn: "Submission Date", labelBn: "জমা দেওয়ার তারিখ", placeholderEn: "2026-12-29", placeholderBn: "2026-12-29", type: "date", group: "meta" },
    ],
  },
  application: {
    type: "application",
    slug: "application",
    nameEn: "Application Cover Page",
    nameBn: "আবেদনপত্র কভার পেজ",
    descriptionEn:
      "Formal academic, institutional, and office document submission cover pages.",
    descriptionBn:
      "প্রাতিষ্ঠানিক, অফিসিয়াল ও একাডেমিক আবেদনের জন্য আনুষ্ঠানিক কভার পেজ।",
    isAcademic: false,
    fields: [
      { key: "institution", labelEn: "Organization / Institution", labelBn: "প্রতিষ্ঠানের নাম", placeholderEn: "Office of the Registrar", placeholderBn: "রেজিস্ট্রারের কার্যালয়", type: "text", group: "institution" },
      { key: "docBadge", labelEn: "Document Heading", labelBn: "ডকুমেন্ট শিরোনাম", placeholderEn: "FORMAL APPLICATION", placeholderBn: "আনুষ্ঠানিক আবেদনপত্র", type: "text", group: "document" },
      { key: "recipient", labelEn: "To (Recipient)", labelBn: "প্রাপক", placeholderEn: "The Head of Department\nDepartment of CSE", placeholderBn: "বিভাগীয় প্রধান\nসিএসই বিভাগ", type: "textarea", required: true, group: "submittedTo" },
      { key: "topic", labelEn: "Subject", labelBn: "বিষয়", placeholderEn: "Application for Academic Transcript Verification", placeholderBn: "একাডেমিক ট্রান্সক্রিপ্ট যাচাইকরণের জন্য আবেদন", type: "text", required: true, group: "document" },
      { key: "bodyText", labelEn: "Summary / Note", labelBn: "সংক্ষিপ্ত বিবরণ", placeholderEn: "Enclosed please find the required documents for your kind consideration.", placeholderBn: "সদয় বিবেচনার জন্য প্রয়োজনীয় কাগজপত্র সংযুক্ত করা হলো।", type: "textarea", optional: true, group: "body" },
      { key: "studentName", labelEn: "Applicant Name", labelBn: "আবেদনকারীর নাম", placeholderEn: "Sadia Afrin", placeholderBn: "সাদিয়া আফরিন", type: "text", required: true, group: "submittedBy" },
      { key: "studentId", labelEn: "ID / Reference No.", labelBn: "আইডি / রেফারেন্স নং", placeholderEn: "ID: 20221034", placeholderBn: "আইডি: ২০২২১০৩৪", type: "text", optional: true, group: "submittedBy" },
      { key: "attachments", labelEn: "Attachments", labelBn: "সংযুক্তি", placeholderEn: "1. Photocopy of National ID\n2. Academic Transcript", placeholderBn: "১. জাতীয় পরিচয়পত্রের ফটোকপি\n২. একাডেমিক ট্রান্সক্রিপ্ট", type: "textarea", optional: true, group: "meta" },
      { key: "submissionDate", labelEn: "Date", labelBn: "তারিখ", placeholderEn: "2026-12-29", placeholderBn: "2026-12-29", type: "date", group: "meta" },
    ],
  },
  cover_letter: {
    type: "cover_letter",
    slug: "cover-letter",
    nameEn: "Resume Cover Letter",
    nameBn: "রিজিউমি কভার লেটার",
    descriptionEn:
      "Clean, structured job and internship cover letters tailored for Bangladeshi and international employers.",
    descriptionBn:
      "চাকরি ও ইন্টার্নশিপের আবেদনের জন্য পরিচ্ছন্ন কভার লেটার।",
    isAcademic: false,
    fields: [
      { key: "studentName", labelEn: "Applicant Name", labelBn: "আবেদনকারীর নাম", placeholderEn: "Mehedi Hasan", placeholderBn: "মেহেদী হাসান", type: "text", required: true, group: "submittedBy" },
      { key: "applicantContact", labelEn: "Phone, Email & Address", labelBn: "ফোন, ইমেইল ও ঠিকানা", placeholderEn: "+880 1700-000000 | mehedi@example.com | Dhaka, Bangladesh", placeholderBn: "+৮৮০ ১৭০০-০০০০০০ | mehedi@example.com | ঢাকা, বাংলাদেশ", type: "text", group: "submittedBy" },
      { key: "docBadge", labelEn: "Document Heading", labelBn: "শিরোনাম", placeholderEn: "COVER LETTER", placeholderBn: "কভার লেটার", type: "text", group: "document" },
      { key: "employer", labelEn: "Employer / Hiring Manager", labelBn: "নিয়োগকর্তা / প্রতিষ্ঠান", placeholderEn: "Hiring Manager\nTechBangla Solutions Ltd.\nBanani, Dhaka", placeholderBn: "নিয়োগ ব্যবস্থাপক\nটেকবাংলা সলিউশনস লি.\nবনানী, ঢাকা", type: "textarea", required: true, group: "submittedTo" },
      { key: "topic", labelEn: "Position Applied For", labelBn: "পদের নাম", placeholderEn: "Application for the Position of Junior Software Engineer", placeholderBn: "জুনিয়র সফটওয়্যার ইঞ্জিনিয়ার পদের জন্য আবেদন", type: "text", required: true, group: "document" },
      { key: "bodyText", labelEn: "Letter Body", labelBn: "মূল বক্তব্য", placeholderEn: "Dear Hiring Manager,\n\nI am writing to express my strong interest in the Junior Software Engineer position. With hands-on experience in TypeScript, React, and PostgreSQL, I am eager to contribute to your engineering team.\n\nSincerely,\nMehedi Hasan", placeholderBn: "মহোদয়,\n\nজুনিয়র সফটওয়্যার ইঞ্জিনিয়ার পদের জন্য আমি আমার আগ্রহ প্রকাশ করছি। টাইপস্ক্রিপ্ট, রিয়্যাক্ট এবং পোস্টগ্রেএসকিউএল নিয়ে কাজের অভিজ্ঞতার মাধ্যমে আপনার দলে অবদান রাখতে আমি আগ্রহী।\n\nবিনীত,\nমেহেদী হাসান", type: "textarea", required: true, group: "body" },
      { key: "submissionDate", labelEn: "Date", labelBn: "তারিখ", placeholderEn: "2026-12-29", placeholderBn: "2026-12-29", type: "date", group: "meta" },
    ],
  },
  custom: {
    type: "custom",
    slug: "custom",
    nameEn: "General / Custom Title Page",
    nameBn: "সাধারণ / কাস্টম টাইটেল পেজ",
    descriptionEn:
      "Flexible title pages for seminar reports, training manuals, books, portfolios, and custom documents.",
    descriptionBn:
      "সেমিনার রিপোর্ট, ট্রেনিং ম্যানুয়াল, বই, পোর্টফোলিও এবং যেকোনো কাস্টম ডকুমেন্টের জন্য নমনীয় কভার পেজ।",
    isAcademic: false,
    fields: [
      { key: "institution", labelEn: "Organization / Publisher", labelBn: "প্রতিষ্ঠান / প্রকাশক", placeholderEn: "Bangladesh Youth Leadership Center", placeholderBn: "বাংলাদেশ ইয়ুথ লিডারশিপ সেন্টার", type: "text", group: "institution" },
      { key: "docBadge", labelEn: "Category / Label", labelBn: "ধরন / লেবেল", placeholderEn: "SEMINAR REPORT", placeholderBn: "সেমিনার রিপোর্ট", type: "text", group: "document" },
      { key: "topic", labelEn: "Document Title", labelBn: "ডকুমেন্টের শিরোনাম", placeholderEn: "Annual Training & Development Dossier", placeholderBn: "বার্ষিক প্রশিক্ষণ ও উন্নয়ন প্রতিবেদন", type: "text", required: true, group: "document" },
      { key: "subtitle", labelEn: "Subtitle", labelBn: "উপ-শিরোনাম", placeholderEn: "Prepared for the Annual Review Meeting", placeholderBn: "বার্ষিক পর্যালোচনা সভার জন্য প্রস্তুত", type: "text", optional: true, group: "document" },
      { key: "studentName", labelEn: "Prepared By", labelBn: "প্রস্তুতকারক", placeholderEn: "Mahmudul Islam", placeholderBn: "মাহমুদুল ইসলাম", type: "text", group: "submittedBy" },
      { key: "teacherName", labelEn: "Prepared For", labelBn: "যার জন্য প্রস্তুত", placeholderEn: "Executive Committee", placeholderBn: "নির্বাহী কমিটি", type: "text", optional: true, group: "submittedTo" },
      { key: "submissionDate", labelEn: "Date", labelBn: "তারিখ", placeholderEn: "2026-12-29", placeholderBn: "2026-12-29", type: "date", group: "meta" },
    ],
  },
};

export const ALL_DOCUMENT_TYPES: DocumentTypeConfig[] = Object.values(DOCUMENT_TYPE_CONFIGS);
