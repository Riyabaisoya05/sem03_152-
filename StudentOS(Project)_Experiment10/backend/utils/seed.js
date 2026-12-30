const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");

const User = require("../models/User");
const Subject = require("../models/Subject");
const Unit = require("../models/Unit");
const Topic = require("../models/Topic");
const Task = require("../models/Task");
const Event = require("../models/Event");
const Habit = require("../models/Habit");
const HabitLog = require("../models/HabitLog");
const Goal = require("../models/Goal");
const Revision = require("../models/Revision");
const QuizQuestion = require("../models/QuizQuestion");
const Notification = require("../models/Notification");
const { recalculateSubjectProgress, formatDateKey } = require("./progress");
const { syncUserNotifications } = require("./notifications");

const DEMO_EMAIL = process.env.DEMO_USER_EMAIL || "demo@studentos.edu";
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || "Student@123";

const daysFromNow = (offset, hour = 10, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const runSeed = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set in backend/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB for seeding...");

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = await User.create({
      name: "Riya Sharma",
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      course: "B.Tech Computer Science",
      semester: "Semester 3",
      college: "National Institute of Technology",
      bio: "Third-semester CS student passionate about systems, data science, and clean design.",
      dailyStudyGoal: 6,
      avatarColor: "#FBCFE8",
    });
    console.log("Created demo student account.");
  } else {
    console.log("Found existing demo student account. Refreshing sample data...");
    await Promise.all([
      Subject.deleteMany({ user: user._id }),
      Unit.deleteMany({ user: user._id }),
      Topic.deleteMany({ user: user._id }),
      Task.deleteMany({ user: user._id }),
      Event.deleteMany({ user: user._id }),
      Habit.deleteMany({ user: user._id }),
      HabitLog.deleteMany({ user: user._id }),
      Goal.deleteMany({ user: user._id }),
      Revision.deleteMany({ user: user._id }),
      QuizQuestion.deleteMany({ user: user._id }),
      Notification.deleteMany({ user: user._id }),
    ]);
  }

  // 1. Subjects + Units + Topics + Subtopics
  const syllabusData = [
    {
      name: "Operating System",
      code: "CS301",
      description: "Processes, CPU scheduling, deadlocks, memory management, and file systems.",
      semester: "Semester 3",
      teacherName: "Dr. Ananya Mehta",
      color: "#A78BFA",
      units: [
        {
          title: "Unit 1: Process Management",
          description: "Process lifecycle, states, PCB, and threads.",
          topics: [
            { title: "Process States & PCB", done: true, subs: ["State transition diagram", "Context switching"] },
            { title: "CPU Scheduling Algorithms", done: true, subs: ["FCFS & SJF", "Round Robin", "Priority Scheduling"] },
            { title: "Threads & Concurrency", done: true, subs: ["User vs Kernel threads", "Multithreading models"] },
          ],
        },
        {
          title: "Unit 2: Deadlocks & Synchronization",
          description: "Mutual exclusion, semaphores, and deadlock handling.",
          topics: [
            { title: "Critical Section & Semaphores", done: true, subs: ["Mutex locks", "Producer-Consumer problem"] },
            { title: "Deadlock Avoidance & Banker's Algorithm", done: false, subs: ["Safe state check", "Resource allocation graph"] },
            { title: "Deadlock Detection & Recovery", done: false, subs: ["Wait-for graph", "Preemption methods"] },
          ],
        },
        {
          title: "Unit 3: Memory Management",
          description: "Paging, segmentation, and virtual memory.",
          topics: [
            { title: "Paging & Segmentation", done: true, subs: ["Page table", "TLB hit ratio"] },
            { title: "Page Replacement Algorithms", done: true, subs: ["FIFO", "LRU", "Optimal"] },
          ],
        },
      ],
    },
    {
      name: "Advanced Data Science",
      code: "DS302",
      description: "Statistical inference, feature engineering, regression, and model evaluation.",
      semester: "Semester 3",
      teacherName: "Prof. Vikram Rao",
      color: "#F472B6",
      units: [
        {
          title: "Unit 1: Data Preprocessing & EDA",
          description: "Handling missing data, outliers, and transformations.",
          topics: [
            { title: "Missing Value Imputation", done: true, subs: ["Mean/Median", "KNN Imputer"] },
            { title: "Feature Scaling & Encoding", done: true, subs: ["StandardScaler", "One-Hot Encoding"] },
            { title: "Outlier Detection Techniques", done: false, subs: ["IQR method", "Z-score"] },
          ],
        },
        {
          title: "Unit 2: Supervised Learning",
          description: "Linear models, trees, and evaluation metrics.",
          topics: [
            { title: "Linear & Logistic Regression", done: true, subs: ["Gradient descent", "Regularization (L1/L2)"] },
            { title: "Decision Trees & Random Forests", done: false, subs: ["Entropy & Gini", "Pruning"] },
            { title: "Model Evaluation Metrics", done: false, subs: ["Confusion Matrix", "ROC-AUC", "F1-Score"] },
          ],
        },
      ],
    },
    {
      name: "Object-Oriented Programming",
      code: "CS304",
      description: "Encapsulation, inheritance, polymorphism, abstraction, and design patterns.",
      semester: "Semester 3",
      teacherName: "Dr. Kavita Nair",
      color: "#34D399",
      units: [
        {
          title: "Unit 1: OOP Foundations",
          description: "Classes, objects, constructors, and encapsulation.",
          topics: [
            { title: "Classes, Objects & Constructors", done: true, subs: ["Copy constructor", "Access specifiers"] },
            { title: "Encapsulation & Abstraction", done: true, subs: ["Getters/Setters", "Abstract classes"] },
          ],
        },
        {
          title: "Unit 2: Inheritance & Polymorphism",
          description: "Code reuse, overriding, interfaces, and runtime dispatch.",
          topics: [
            { title: "Types of Inheritance", done: true, subs: ["Single & Multilevel", "Diamond problem"] },
            { title: "Compile-time & Runtime Polymorphism", done: true, subs: ["Method overloading", "Virtual functions"] },
            { title: "Interfaces & Exception Handling", done: false, subs: ["Custom exceptions", "Try-catch-finally"] },
          ],
        },
      ],
    },
    {
      name: "Data Visualization Using Python",
      code: "DS305",
      description: "Matplotlib, Seaborn, Plotly dashboards, and visual storytelling.",
      semester: "Semester 3",
      teacherName: "Prof. Arjun Kapoor",
      color: "#F59E0B",
      units: [
        {
          title: "Unit 1: Matplotlib Fundamentals",
          description: "Line, bar, scatter, and subplot customization.",
          topics: [
            { title: "Figures, Axes & Subplots", done: true, subs: ["GridSpec", "Annotations"] },
            { title: "Styling & Saving Charts", done: true, subs: ["Color palettes", "DPI & export"] },
          ],
        },
        {
          title: "Unit 2: Seaborn & Interactive Plots",
          description: "Statistical visualization and interactive web charts.",
          topics: [
            { title: "Heatmaps & Pairplots in Seaborn", done: false, subs: ["Correlation matrix", "Hue grouping"] },
            { title: "Interactive Charts with Plotly", done: false, subs: ["Hover templates", "Dashboards"] },
            { title: "Storytelling with Data", done: false, subs: ["Choosing right chart", "Avoiding clutter"] },
          ],
        },
      ],
    },
  ];

  const createdSubjects = {};
  const completedTopicsBySubject = {};

  for (const s of syllabusData) {
    const subject = await Subject.create({
      user: user._id,
      name: s.name,
      code: s.code,
      description: s.description,
      semester: s.semester,
      teacherName: s.teacherName,
      color: s.color,
    });
    createdSubjects[s.name] = subject;
    completedTopicsBySubject[s.name] = [];

    for (let uIdx = 0; uIdx < s.units.length; uIdx += 1) {
      const u = s.units[uIdx];
      const unit = await Unit.create({
        user: user._id,
        subject: subject._id,
        title: u.title,
        description: u.description,
        order: uIdx + 1,
      });

      for (let tIdx = 0; tIdx < u.topics.length; tIdx += 1) {
        const t = u.topics[tIdx];
        const topic = await Topic.create({
          user: user._id,
          subject: subject._id,
          unit: unit._id,
          title: t.title,
          notes: `Key concepts and exam notes for ${t.title}.`,
          isCompleted: t.done,
          completedAt: t.done ? daysFromNow(-(tIdx + uIdx + 1)) : null,
          subtopics: t.subs.map((st, idx) => ({ title: st, isCompleted: t.done || idx === 0 })),
          order: tIdx + 1,
        });
        if (t.done) {
          completedTopicsBySubject[s.name].push({ topic, unitTitle: u.title });
        }
      }
    }

    await recalculateSubjectProgress(subject._id, user._id);
  }

  // 2. Tasks
  await Task.insertMany([
    {
      user: user._id,
      title: "Complete OS assignment",
      description: "Implement Round Robin and Priority scheduling comparison table with Gantt charts.",
      category: "Assignment",
      subject: createdSubjects["Operating System"]._id,
      priority: "High",
      dueDate: daysFromNow(1, 23, 59),
      status: "Pending",
    },
    {
      user: user._id,
      title: "Revise OOP inheritance",
      description: "Review multilevel inheritance, diamond problem, and method overriding examples.",
      category: "Revision",
      subject: createdSubjects["Object-Oriented Programming"]._id,
      priority: "High",
      dueDate: daysFromNow(0, 18, 0),
      status: "Completed",
      completedAt: daysFromNow(0, 14, 0),
    },
    {
      user: user._id,
      title: "Practice Python visualization",
      description: "Build a correlation heatmap and interactive scatter plot using Seaborn and Plotly.",
      category: "Homework",
      subject: createdSubjects["Data Visualization Using Python"]._id,
      priority: "Medium",
      dueDate: daysFromNow(2, 17, 0),
      status: "In Progress",
    },
    {
      user: user._id,
      title: "Complete Data Science notes",
      description: "Summarize feature scaling, outlier detection, and regression regularization notes.",
      category: "Exam Preparation",
      subject: createdSubjects["Advanced Data Science"]._id,
      priority: "Medium",
      dueDate: daysFromNow(4, 15, 0),
      status: "Pending",
    },
    {
      user: user._id,
      title: "Solve 5 deadlock numericals",
      description: "Practice Banker's algorithm safe sequence questions from past papers.",
      category: "Exam Preparation",
      subject: createdSubjects["Operating System"]._id,
      priority: "High",
      dueDate: daysFromNow(3, 19, 0),
      status: "Pending",
    },
    {
      user: user._id,
      title: "Organize semester lab files",
      description: "Back up Python notebooks and lab reports to cloud drive.",
      category: "Personal",
      subject: null,
      priority: "Low",
      dueDate: daysFromNow(5, 20, 0),
      status: "Completed",
      completedAt: daysFromNow(-1, 18, 0),
    },
    {
      user: user._id,
      title: "Prepare OOP mini-project UML",
      description: "Draft class diagram for Library Management System.",
      category: "Assignment",
      subject: createdSubjects["Object-Oriented Programming"]._id,
      priority: "Medium",
      dueDate: daysFromNow(-1, 18, 0),
      status: "Completed",
      completedAt: daysFromNow(-2, 16, 0),
    },
  ]);

  // 3. Calendar Events
  await Event.insertMany([
    {
      user: user._id,
      title: "OS Assignment Submission",
      description: "Upload PDF report to the college LMS portal.",
      type: "Deadline",
      subject: createdSubjects["Operating System"]._id,
      date: daysFromNow(1),
      time: "11:59 PM",
    },
    {
      user: user._id,
      title: "Mid-Sem Exam: Operating System",
      description: "Units 1 & 2 — Room B-204.",
      type: "Exam",
      subject: createdSubjects["Operating System"]._id,
      date: daysFromNow(6),
      time: "09:30 AM",
    },
    {
      user: user._id,
      title: "Data Science Quiz",
      description: "Covers EDA, preprocessing, and regression.",
      type: "Exam",
      subject: createdSubjects["Advanced Data Science"]._id,
      date: daysFromNow(9),
      time: "02:00 PM",
    },
    {
      user: user._id,
      title: "Python Visualization Lab Demo",
      description: "Present Seaborn & Plotly mini-dashboard to lab instructor.",
      type: "Deadline",
      subject: createdSubjects["Data Visualization Using Python"]._id,
      date: daysFromNow(5),
      time: "10:00 AM",
    },
    {
      user: user._id,
      title: "Study Group Meetup",
      description: "Group revision for OOP polymorphism and exception handling.",
      type: "Event",
      subject: createdSubjects["Object-Oriented Programming"]._id,
      date: daysFromNow(2),
      time: "05:00 PM",
    },
    {
      user: user._id,
      title: "Return Library Reference Book",
      description: "Silberschatz OS Concepts 10th Edition.",
      type: "Reminder",
      subject: null,
      date: daysFromNow(3),
      time: "04:00 PM",
    },
  ]);

  // 4. Habits & HabitLogs (10-day history for rich charts & streaks)
  const habits = await Habit.insertMany([
    {
      user: user._id,
      name: "Daily Study",
      description: "Study for 2 hours with zero distractions",
      category: "Study",
      color: "#A78BFA",
      targetMinutes: 120,
      isDefault: true,
    },
    {
      user: user._id,
      name: "Reading",
      description: "Read for 20 minutes daily",
      category: "Mindset",
      color: "#F472B6",
      targetMinutes: 20,
      isDefault: true,
    },
    {
      user: user._id,
      name: "Coding Practice",
      description: "Practice coding and DSA problems",
      category: "Skill",
      color: "#34D399",
      targetMinutes: 45,
      isDefault: true,
    },
    {
      user: user._id,
      name: "Exercise",
      description: "30 minutes of movement or workout",
      category: "Health",
      color: "#FB923C",
      targetMinutes: 30,
      isDefault: true,
    },
    {
      user: user._id,
      name: "Revision",
      description: "Revise yesterday's completed topics",
      category: "Study",
      color: "#60A5FA",
      targetMinutes: 30,
      isDefault: true,
    },
  ]);

  const studyHoursPattern = [2.5, 4, 3.5, 5, 3, 6, 4.5, 3.5, 5.5, 4]; // oldest -> today
  const logDocs = [];

  for (let daysAgo = 9; daysAgo >= 0; daysAgo -= 1) {
    const dateKey = formatDateKey(daysFromNow(-daysAgo));
    const idx = 9 - daysAgo;

    // Daily Study
    logDocs.push({
      user: user._id,
      habit: habits[0]._id,
      date: dateKey,
      completed: true,
      studyMinutes: Math.round(studyHoursPattern[idx] * 60),
    });

    // Reading (skip 2 days for realism)
    if (daysAgo !== 4 && daysAgo !== 8) {
      logDocs.push({
        user: user._id,
        habit: habits[1]._id,
        date: dateKey,
        completed: true,
        studyMinutes: 20,
      });
    }

    // Coding Practice (skip 1 day)
    if (daysAgo !== 3) {
      logDocs.push({
        user: user._id,
        habit: habits[2]._id,
        date: dateKey,
        completed: true,
        studyMinutes: 45,
      });
    }

    // Exercise (skip 3 days)
    if (daysAgo % 3 !== 1) {
      logDocs.push({
        user: user._id,
        habit: habits[3]._id,
        date: dateKey,
        completed: true,
        studyMinutes: 30,
      });
    }

    // Revision (last 6 days streak)
    if (daysAgo <= 5) {
      logDocs.push({
        user: user._id,
        habit: habits[4]._id,
        date: dateKey,
        completed: true,
        studyMinutes: 30,
      });
    }
  }

  await HabitLog.insertMany(logDocs);

  // 5. Goals
  await Goal.insertMany([
    {
      user: user._id,
      title: "Score 9+ SGPA in Semester 3",
      description: "Stay consistent with assignments, lab work, and weekly syllabus revision.",
      category: "Academic Goals",
      startDate: daysFromNow(-30),
      targetDate: daysFromNow(60),
      progress: 65,
      status: "In Progress",
    },
    {
      user: user._id,
      title: "Finish Python Data Visualization Portfolio",
      description: "Build and publish 4 clean exploratory visualization notebooks on GitHub.",
      category: "Skill Development",
      startDate: daysFromNow(-15),
      targetDate: daysFromNow(20),
      progress: 50,
      status: "In Progress",
    },
    {
      user: user._id,
      title: "Prepare Summer Internship Resume",
      description: "Highlight StudentOS MERN project, DSA progress, and coursework.",
      category: "Career Goals",
      startDate: daysFromNow(-10),
      targetDate: daysFromNow(14),
      progress: 30,
      status: "In Progress",
    },
    {
      user: user._id,
      title: "Read 3 Personal Growth Books",
      description: "Build a relaxing 20-minute bedtime reading routine.",
      category: "Personal Goals",
      startDate: daysFromNow(-40),
      targetDate: daysFromNow(5),
      progress: 100,
      status: "Completed",
      completedAt: daysFromNow(-3),
    },
  ]);

  // 6. Revision history
  const osCompleted = completedTopicsBySubject["Operating System"];
  if (osCompleted.length > 0) {
    await Revision.create({
      user: user._id,
      subject: createdSubjects["Operating System"]._id,
      topics: osCompleted.slice(0, 3).map((item) => ({
        topic: item.topic._id,
        title: item.topic.title,
        unitTitle: item.unitTitle,
        reviewed: true,
        reviewedAt: daysFromNow(-1),
      })),
      totalTopics: Math.min(3, osCompleted.length),
      reviewedCount: Math.min(3, osCompleted.length),
      status: "Completed",
      durationMinutes: 35,
      notes: "Felt confident about CPU scheduling; revisit Banker's algorithm next.",
      completedAt: daysFromNow(-1),
    });
  }

  // 7. Quiz Questions
  await QuizQuestion.insertMany([
    {
      user: user._id,
      subject: createdSubjects["Operating System"]._id,
      question: "Which CPU scheduling algorithm can lead to starvation if low-priority processes keep waiting?",
      options: ["Round Robin", "FCFS", "Priority Scheduling", "FIFO"],
      correctAnswer: 2,
      explanation: "Non-aging Priority Scheduling can indefinitely delay low-priority processes when high-priority tasks keep arriving.",
      difficulty: "Easy",
    },
    {
      user: user._id,
      subject: createdSubjects["Operating System"]._id,
      question: "Which of the following is NOT one of Coffman's four necessary conditions for deadlock?",
      options: ["Mutual Exclusion", "Hold and Wait", "Preemption", "Circular Wait"],
      correctAnswer: 2,
      explanation: "The four conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.",
      difficulty: "Medium",
    },
    {
      user: user._id,
      subject: createdSubjects["Object-Oriented Programming"]._id,
      question: "Which OOP concept allows a subclass to provide a specific implementation of a parent class method?",
      options: ["Method Overloading", "Method Overriding", "Encapsulation", "Data Hiding"],
      correctAnswer: 1,
      explanation: "Method overriding achieves runtime polymorphism by redefining a base class method in a derived class.",
      difficulty: "Easy",
    },
    {
      user: user._id,
      subject: createdSubjects["Advanced Data Science"]._id,
      question: "Which metric is best suited for evaluating a classifier on a heavily imbalanced dataset?",
      options: ["Accuracy", "F1-Score", "Mean Squared Error", "R-Squared"],
      correctAnswer: 1,
      explanation: "F1-Score balances precision and recall, making it far more informative than raw accuracy on imbalanced classes.",
      difficulty: "Medium",
    },
    {
      user: user._id,
      subject: createdSubjects["Data Visualization Using Python"]._id,
      question: "Which Seaborn function is commonly used to visualize a correlation matrix?",
      options: ["sns.lineplot()", "sns.heatmap()", "sns.boxplot()", "sns.countplot()"],
      correctAnswer: 1,
      explanation: "sns.heatmap() renders matrix values with color encoding, ideal for correlation matrices.",
      difficulty: "Easy",
    },
  ]);

  await syncUserNotifications(user._id);

  console.log("Seed completed successfully!");
  console.log("Demo account email:", DEMO_EMAIL);
  await mongoose.disconnect();
};

runSeed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
