import React, { useState, useEffect } from 'react';
import { User, Calendar, CheckSquare, MessageCircle, Download, Edit } from 'lucide-react';

function RegretLater() {
  const GEMINI_API_KEY = 'AIzaSyCqGDjp4kIvLwS7jeATa9UefkD_Qn4kzC4';
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentUser, setCurrentUser] = useState('');
  const [activeSection, setActiveSection] = useState('hero');
  const [profileSaved, setProfileSaved] = useState(false);
  const [routineSaved, setRoutineSaved] = useState(false);
  const [hasTasks, setHasTasks] = useState(false);
  const [profile, setProfile] = useState({
    situation: '',
    goal: '',
    struggles: '',
    skills: ''
  });
  const [routine, setRoutine] = useState({
    wakeTime: '06:00',
    sleepTime: '22:00',
    gym: false,
    study: false,
    family: false,
    prayer: false,
    rest: false,
    workDuration: 8,
    breakDuration: 1
  });
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState({
    name: '',
    priority: 'Medium',
    duration: '',
    urgent: false
  });
  const [aiOutput, setAiOutput] = useState('');
  const [askInput, setAskInput] = useState('');
  const [askOutput, setAskOutput] = useState('');
  const [planHistory, setPlanHistory] = useState([]);

  // Load saved data on mount
  useEffect(() => {
    const loggedInUser = localStorage.getItem('regretlater_currentUser');
    if (loggedInUser) {
      setCurrentUser(loggedInUser);
      setIsLoggedIn(true);
      
      const savedProfile = localStorage.getItem(`${loggedInUser}_profile`);
      const savedRoutine = localStorage.getItem(`${loggedInUser}_routine`);
      const savedTasks = localStorage.getItem(`${loggedInUser}_tasks`);
      const savedProfileSaved = localStorage.getItem(`${loggedInUser}_profileSaved`);
      const savedRoutineSaved = localStorage.getItem(`${loggedInUser}_routineSaved`);
      const savedHasTasks = localStorage.getItem(`${loggedInUser}_hasTasks`);
      const savedPlanHistory = localStorage.getItem(`${loggedInUser}_planHistory`);

      if (savedProfile) setProfile(JSON.parse(savedProfile));
      if (savedRoutine) setRoutine(JSON.parse(savedRoutine));
      if (savedTasks) setTasks(JSON.parse(savedTasks));
      if (savedProfileSaved) setProfileSaved(JSON.parse(savedProfileSaved));
      if (savedRoutineSaved) setRoutineSaved(JSON.parse(savedRoutineSaved));
      if (savedHasTasks) setHasTasks(JSON.parse(savedHasTasks));
      if (savedPlanHistory) setPlanHistory(JSON.parse(savedPlanHistory));
    }
  }, []);

  // Auto-save data
  useEffect(() => {
    if (currentUser) localStorage.setItem(`${currentUser}_profile`, JSON.stringify(profile));
  }, [profile, currentUser]);

  useEffect(() => {
    if (currentUser) localStorage.setItem(`${currentUser}_routine`, JSON.stringify(routine));
  }, [routine, currentUser]);

  useEffect(() => {
    if (currentUser) localStorage.setItem(`${currentUser}_tasks`, JSON.stringify(tasks));
  }, [tasks, currentUser]);

  useEffect(() => {
    if (currentUser) localStorage.setItem(`${currentUser}_profileSaved`, JSON.stringify(profileSaved));
  }, [profileSaved, currentUser]);

  useEffect(() => {
    if (currentUser) localStorage.setItem(`${currentUser}_routineSaved`, JSON.stringify(routineSaved));
  }, [routineSaved, currentUser]);

  useEffect(() => {
    if (currentUser) localStorage.setItem(`${currentUser}_hasTasks`, JSON.stringify(hasTasks));
  }, [hasTasks, currentUser]);

  useEffect(() => {
    if (currentUser) localStorage.setItem(`${currentUser}_planHistory`, JSON.stringify(planHistory));
  }, [planHistory, currentUser]);

  const validateEmail = (email) => {
    return email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  };

  const handleSignUp = () => {
    if (!email || !password || !confirmPassword) {
      alert('Please fill all fields');
      return;
    }
    
    if (!validateEmail(email)) {
      alert('Please enter a valid email address');
      return;
    }

    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    if (password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    const users = JSON.parse(localStorage.getItem('regretlater_users') || '{}');
    
    if (users[email]) {
      alert('Email already registered! Please login.');
      setIsSignUp(false);
      return;
    }

    users[email] = password;
    localStorage.setItem('regretlater_users', JSON.stringify(users));
    setCurrentUser(email);
    setIsLoggedIn(true);
    localStorage.setItem('regretlater_currentUser', email);
    alert('Account created successfully!');
  };

  const handleLogin = () => {
    if (!email || !password) {
      alert('Please enter email and password');
      return;
    }

    if (!validateEmail(email)) {
      alert('Please enter a valid email address');
      return;
    }
    
    const users = JSON.parse(localStorage.getItem('regretlater_users') || '{}');
    
    if (users[email]) {
      if (users[email] === password) {
        setCurrentUser(email);
        setIsLoggedIn(true);
        localStorage.setItem('regretlater_currentUser', email);
      } else {
        alert('Incorrect password!');
      }
    } else {
      alert('Email not found! Please sign up first.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    localStorage.removeItem('regretlater_currentUser');
    setActiveSection('hero');
  };

  const addTask = () => {
    if (taskInput.name && taskInput.duration) {
      setTasks([...tasks, { ...taskInput, id: Date.now() }]);
      setTaskInput({ name: '', priority: 'Medium', duration: '', urgent: false });
      setHasTasks(true);
    }
  };

  const deleteTask = (id) => {
    const newTasks = tasks.filter(t => t.id !== id);
    setTasks(newTasks);
    if (newTasks.length === 0) setHasTasks(false);
  };

  const generatePlan = async () => {
    if (!profileSaved || !routineSaved) {
      setAiOutput('Please complete your profile and routine settings first!');
      return;
    }

    setAiOutput('Generating your personalized daily plan...');
    
    const tasksText = tasks.length > 0 
      ? `Tasks: ${tasks.map(t => `${t.name} (${t.duration}min, ${t.priority}${t.urgent ? ', URGENT' : ''})`).join('; ')}`
      : 'No tasks - create general schedule.';

    const prompt = `Create a detailed time-blocked daily schedule:

Profile: ${profile.situation || 'Not set'} | Goal: ${profile.goal || 'Not set'}
Routine: Wake ${routine.wakeTime}, Sleep ${routine.sleepTime}, Work ${routine.workDuration}h
Activities: ${[routine.gym && 'Gym', routine.study && 'Study', routine.family && 'Family', routine.prayer && 'Prayer', routine.rest && 'Rest'].filter(Boolean).join(', ')}
${tasksText}

Create a realistic schedule with time blocks and emojis. Format each item on a new line.`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

      const data = await response.json();
      
      if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        const generatedPlan = data.candidates[0].content.parts[0].text;
        setAiOutput(generatedPlan);
        
        // Save to history with checkable items
        const planItems = generatedPlan.split('\n')
          .filter(line => line.trim().length > 0)
          .map((item, idx) => ({
            id: Date.now() + idx,
            text: item,
            completed: false
          }));

        const newPlan = {
          id: Date.now(),
          date: new Date().toISOString(),
          dateString: new Date().toLocaleDateString(),
          profile: {...profile},
          routine: {...routine},
          tasks: [...tasks],
          planText: generatedPlan,
          planItems: planItems,
          completedCount: 0
        };

        setPlanHistory([newPlan, ...planHistory].slice(0, 10));
        
      } else if (data.error) {
        setAiOutput(`Error: ${data.error.message}`);
      } else {
        setAiOutput('Unable to generate plan.');
      }
    } catch (err) {
      setAiOutput('Connection error. Check API key.');
    }
  };

  const askAI = async () => {
    if (!askInput.trim()) return;
    setAskOutput('Thinking...');
    
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `As a productivity coach, answer: ${askInput}\n\nContext: ${profile.goal || 'No goal set'}` }] }]
        })
      });

      const data = await response.json();
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        setAskOutput(data.candidates[0].content.parts[0].text);
      } else {
        setAskOutput('Unable to get response.');
      }
    } catch (err) {
      setAskOutput('Connection error.');
    }
  };

  const downloadPlan = () => {
    if (!aiOutput) return;
    const content = `REGRETLATER DAILY PLAN\nUser: ${currentUser}\nDate: ${new Date().toLocaleDateString()}\n\n${aiOutput}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Plan-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const togglePlanItem = (planId, itemId) => {
    const updatedHistory = planHistory.map(plan => {
      if (plan.id === planId) {
        const updatedItems = plan.planItems.map(item => 
          item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        const completedCount = updatedItems.filter(i => i.completed).length;
        return { ...plan, planItems: updatedItems, completedCount };
      }
      return plan;
    });
    setPlanHistory(updatedHistory);
  };

  const generateProgressReport = () => {
    const last3Days = planHistory.slice(0, 3);
    if (last3Days.length === 0) {
      return "No plans generated yet. Start by creating your first daily plan!";
    }

    let report = `📊 PROGRESS REPORT - Last ${last3Days.length} Day(s)\n`;
    report += `Generated on: ${new Date().toLocaleDateString()}\n`;
    report += `User: ${currentUser}\n`;
    report += `\n${'='.repeat(60)}\n\n`;

    last3Days.forEach((plan, index) => {
      const totalItems = plan.planItems.length;
      const completedItems = plan.completedCount || 0;
      const percentage = totalItems > 0 ? ((completedItems / totalItems) * 100).toFixed(1) : 0;
      
      report += `Day ${index + 1}: ${plan.dateString}\n`;
      report += `Tasks Completed: ${completedItems}/${totalItems} (${percentage}%)\n`;
      report += `Status: ${percentage >= 80 ? '🌟 Excellent' : percentage >= 60 ? '👍 Good' : percentage >= 40 ? '📈 Fair' : '⚠️ Needs Improvement'}\n`;
      
      if (plan.planItems.length > 0) {
        report += `\n✅ Completed Items:\n`;
        const completed = plan.planItems.filter(i => i.completed);
        if (completed.length > 0) {
          completed.forEach(item => {
            report += `  ✓ ${item.text}\n`;
          });
        } else {
          report += `  None\n`;
        }
        
        report += `\n⏳ Pending Items:\n`;
        const pending = plan.planItems.filter(i => !i.completed);
        if (pending.length > 0) {
          pending.forEach(item => {
            report += `  ○ ${item.text}\n`;
          });
        } else {
          report += `  None\n`;
        }
      }
      report += `\n${'-'.repeat(60)}\n\n`;
    });

    const avgCompletion = last3Days.reduce((acc, plan) => {
      const total = plan.planItems.length;
      const completed = plan.completedCount || 0;
      return acc + (total > 0 ? (completed / total) * 100 : 0);
    }, 0) / last3Days.length;

    report += `📈 OVERALL SUMMARY\n`;
    report += `Average Completion Rate: ${avgCompletion.toFixed(1)}%\n`;
    report += `Total Days Tracked: ${last3Days.length}\n`;
    report += `Best Day: ${last3Days.reduce((best, plan) => {
      const rate = plan.planItems.length > 0 ? (plan.completedCount || 0) / plan.planItems.length : 0;
      return rate > (best.rate || 0) ? { date: plan.dateString, rate } : best;
    }, {}).date || 'N/A'}\n`;
    report += `\n💡 INSIGHTS:\n`;
    if (avgCompletion >= 80) {
      report += `Amazing work! You're crushing your goals! 🎯\n`;
    } else if (avgCompletion >= 60) {
      report += `Great progress! Keep up the momentum! 💪\n`;
    } else if (avgCompletion >= 40) {
      report += `You're building consistency. Stay focused! 📈\n`;
    } else {
      report += `Don't give up! Small steps lead to big changes. 🌱\n`;
    }
    report += `\n🔥 Keep going! Consistency is the key to building discipline.\n`;

    return report;
  };

  const downloadProgressReport = () => {
    const report = generateProgressReport();
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Progress-Report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-gradient-to-br from-teal-50 to-white">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-10">
          <img src="/logo.png" alt="Logo" className="w-24 h-24 mx-auto mb-6" />
          <h1 className="text-4xl font-extralight text-center mb-2">RegretLater</h1>
          <p className="text-gray-500 text-center mb-8 font-light">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </p>
          
          <div className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full px-5 py-4 border rounded-2xl focus:outline-none focus:border-teal-400"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              onKeyPress={(e) => e.key === 'Enter' && (isSignUp ? handleSignUp() : handleLogin())}
              className="w-full px-5 py-4 border rounded-2xl focus:outline-none focus:border-teal-400"
            />
            {isSignUp && (
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                onKeyPress={(e) => e.key === 'Enter' && handleSignUp()}
                className="w-full px-5 py-4 border rounded-2xl focus:outline-none focus:border-teal-400"
              />
            )}
            
            {isSignUp ? (
              <>
                <button 
                  onClick={handleSignUp}
                  className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl font-light text-lg"
                >
                  Sign Up
                </button>
                <button 
                  onClick={() => {
                    setIsSignUp(false);
                    setConfirmPassword('');
                  }}
                  className="w-full py-3 text-teal-600 hover:text-teal-700 font-light"
                >
                  Already have an account? Login
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={handleLogin}
                  className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl font-light text-lg"
                >
                  Login
                </button>
                <button 
                  onClick={() => setIsSignUp(true)}
                  className="w-full py-3 text-teal-600 hover:text-teal-700 font-light"
                >
                  Don't have an account? Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 bg-white shadow-sm z-50 px-6 py-4">
        <div className="flex justify-between items-center max-w-6xl mx-auto">
          <div className="text-sm text-gray-600">
            Steps: Profile {profileSaved ? '✓' : '○'} | Routine {routineSaved ? '✓' : '○'} | Tasks {hasTasks ? '✓' : '○'}
          </div>
          <div className="flex gap-3 items-center">
            <span className="text-sm">📧 {currentUser}</span>
            <button onClick={handleLogout} className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl">
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="pt-20">
        {/* Hero */}
        {activeSection === 'hero' && (
          <div className="flex flex-col items-center justify-center min-h-screen px-6">
            <img src="/logo.png" alt="Logo" className="w-32 h-32 mb-6" />
            <h1 className="text-5xl font-extralight mb-3">RegretLater</h1>
            <p className="text-gray-500 text-center mb-12">Build Discipline. Build Consistency.</p>
            
            <div className="flex gap-4 flex-wrap justify-center">
              <button onClick={() => setActiveSection('profile')} className="px-8 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-full">
                <User size={20} className="inline mr-2" /> Profile
              </button>
              <button onClick={() => setActiveSection('routine')} className="px-8 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-full">
                <Calendar size={20} className="inline mr-2" /> Routine
              </button>
              <button onClick={() => setActiveSection('tasks')} className="px-8 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-full">
                <CheckSquare size={20} className="inline mr-2" /> Tasks
              </button>
              <button onClick={() => setActiveSection('coach')} className="px-8 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-full">
                <MessageCircle size={20} className="inline mr-2" /> AI Coach
              </button>
              <button onClick={() => setActiveSection('history')} className="px-8 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-full">
                📜 History & Progress
              </button>
            </div>
          </div>
        )}

        {/* Profile */}
        {activeSection === 'profile' && (
          <div className="min-h-screen flex items-center justify-center px-6 py-20">
            <div className="w-full max-w-2xl bg-white rounded-3xl shadow-lg p-10">
              <button onClick={() => setActiveSection('hero')} className="text-teal-500 mb-6">← Back</button>
              <h2 className="text-3xl font-light mb-8">About You</h2>
              
              <div className="space-y-6">
                <input type="text" value={profile.situation} onChange={(e) => setProfile({...profile, situation: e.target.value})} placeholder="Current Situation" className="w-full px-5 py-4 border rounded-2xl focus:border-teal-400" />
                <input type="text" value={profile.goal} onChange={(e) => setProfile({...profile, goal: e.target.value})} placeholder="Main Goal" className="w-full px-5 py-4 border rounded-2xl focus:border-teal-400" />
                <textarea value={profile.struggles} onChange={(e) => setProfile({...profile, struggles: e.target.value})} placeholder="Current Struggles" className="w-full px-5 py-4 border rounded-2xl focus:border-teal-400 h-24" />
                <input type="text" value={profile.skills} onChange={(e) => setProfile({...profile, skills: e.target.value})} placeholder="Skills to Improve" className="w-full px-5 py-4 border rounded-2xl focus:border-teal-400" />
                
                <button onClick={() => { setProfileSaved(true); setTimeout(() => setActiveSection('routine'), 500); }} className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl">
                  Save & Continue →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Routine */}
        {activeSection === 'routine' && (
          <div className="min-h-screen flex items-center justify-center px-6 py-20">
            <div className="w-full max-w-2xl bg-white rounded-3xl shadow-lg p-10">
              <button onClick={() => setActiveSection('hero')} className="text-teal-500 mb-6">← Back</button>
              <h2 className="text-3xl font-light mb-8">Routine Preferences</h2>
              
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-2">Wake Time</label>
                    <input type="time" value={routine.wakeTime} onChange={(e) => setRoutine({...routine, wakeTime: e.target.value})} className="w-full px-5 py-4 border rounded-2xl" />
                  </div>
                  <div>
                    <label className="block text-sm mb-2">Sleep Time</label>
                    <input type="time" value={routine.sleepTime} onChange={(e) => setRoutine({...routine, sleepTime: e.target.value})} className="w-full px-5 py-4 border rounded-2xl" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm mb-3">Daily Activities</label>
                  <div className="flex flex-wrap gap-3">
                    {['gym', 'study', 'family', 'prayer', 'rest'].map(activity => (
                      <label key={activity} className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl cursor-pointer">
                        <input type="checkbox" checked={routine[activity]} onChange={(e) => setRoutine({...routine, [activity]: e.target.checked})} />
                        <span className="capitalize">{activity}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-2">Work Duration (hours)</label>
                    <input type="number" value={routine.workDuration} onChange={(e) => setRoutine({...routine, workDuration: e.target.value})} className="w-full px-5 py-4 border rounded-2xl" />
                  </div>
                  <div>
                    <label className="block text-sm mb-2">Break Duration (hours)</label>
                    <input type="number" value={routine.breakDuration} onChange={(e) => setRoutine({...routine, breakDuration: e.target.value})} className="w-full px-5 py-4 border rounded-2xl" />
                  </div>
                </div>
                
                <button onClick={() => { setRoutineSaved(true); setTimeout(() => setActiveSection('tasks'), 500); }} className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl">
                  Save & Continue →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tasks */}
        {activeSection === 'tasks' && (
          <div className="min-h-screen flex items-center justify-center px-6 py-20">
            <div className="w-full max-w-2xl">
              <button onClick={() => setActiveSection('hero')} className="text-teal-500 mb-6">← Back</button>
              
              <div className="bg-white rounded-3xl shadow-lg p-10 mb-6">
                <h2 className="text-3xl font-light mb-8">Add Task (Optional)</h2>
                
                <div className="space-y-4">
                  <input type="text" value={taskInput.name} onChange={(e) => setTaskInput({...taskInput, name: e.target.value})} placeholder="Task Name" className="w-full px-5 py-4 border rounded-2xl" />
                  
                  <div className="grid grid-cols-3 gap-4">
                    <select value={taskInput.priority} onChange={(e) => setTaskInput({...taskInput, priority: e.target.value})} className="px-5 py-4 border rounded-2xl">
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                    <input type="number" value={taskInput.duration} onChange={(e) => setTaskInput({...taskInput, duration: e.target.value})} placeholder="Duration (min)" className="px-5 py-4 border rounded-2xl" />
                    <label className="flex items-center justify-center gap-2 px-4 py-4 bg-gray-50 rounded-2xl cursor-pointer">
                      <input type="checkbox" checked={taskInput.urgent} onChange={(e) => setTaskInput({...taskInput, urgent: e.target.checked})} />
                      <span className="text-sm">Urgent</span>
                    </label>
                  </div>
                  
                  <button onClick={addTask} className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl">
                    Add Task
                  </button>
                </div>
              </div>
              
              <div className="space-y-3">
                {tasks.length === 0 && (
                  <div className="bg-gray-50 rounded-2xl p-6 text-center text-gray-500">
                    No tasks yet. Skip to AI Coach or add tasks here.
                  </div>
                )}
                {tasks.map(task => (
                  <div key={task.id} className="bg-gradient-to-r from-teal-50 to-white rounded-2xl p-6 shadow-sm flex justify-between">
                    <div>
                      <h3 className="font-medium">{task.name}</h3>
                      <div className="text-sm text-gray-600">
                        {task.priority} • {task.duration}min {task.urgent && '• URGENT'}
                      </div>
                    </div>
                    <button onClick={() => deleteTask(task.id)} className="px-4 py-2 text-red-500 hover:bg-red-50 rounded-xl">
                      Delete
                    </button>
                  </div>
                ))}
                
                <button onClick={() => setActiveSection('coach')} className="w-full py-4 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-2xl mt-6">
                  {tasks.length > 0 ? 'Continue to AI Coach →' : 'Skip to AI Coach →'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AI Coach */}
        {activeSection === 'coach' && (
          <div className="min-h-screen px-6 py-20">
            <button onClick={() => setActiveSection('hero')} className="text-teal-500 mb-6">← Back</button>
            
            <div className="max-w-4xl mx-auto space-y-6">
              {!profileSaved || !routineSaved ? (
                <div className="bg-yellow-50 border-2 border-yellow-200 rounded-3xl p-8 text-center">
                  <h3 className="text-2xl mb-3">⚠️ Complete Profile & Routine First!</h3>
                  <button onClick={() => setActiveSection(!profileSaved ? 'profile' : 'routine')} className="px-8 py-3 bg-teal-500 text-white rounded-full">
                    {!profileSaved ? 'Go to Profile' : 'Go to Routine'}
                  </button>
                </div>
              ) : null}
              
              <div className="bg-white rounded-3xl shadow-lg p-10">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-3xl font-light">Generate Daily Plan</h2>
                  <div className="flex gap-2">
                    <button onClick={() => setActiveSection('profile')} className="px-4 py-2 text-teal-600 hover:bg-teal-50 rounded-xl">
                      <Edit size={18} className="inline" /> Edit Profile
                    </button>
                    <button onClick={() => setActiveSection('routine')} className="px-4 py-2 text-teal-600 hover:bg-teal-50 rounded-xl">
                      <Edit size={18} className="inline" /> Edit Routine
                    </button>
                  </div>
                </div>
                <button onClick={generatePlan} className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl mb-6">
                  Generate My Daily Plan
                </button>
                {aiOutput && (
                  <>
                    <div className="bg-teal-50 rounded-2xl p-6 whitespace-pre-wrap mb-4">
                      {aiOutput}
                    </div>
                    <button onClick={downloadPlan} className="w-full flex items-center justify-center gap-2 py-3 bg-gray-800 text-white rounded-2xl">
                      <Download size={20} /> Download Plan
                    </button>
                  </>
                )}
              </div>
              
              <div className="bg-white rounded-3xl shadow-lg p-10">
                <h2 className="text-3xl font-light mb-6">Ask Anything</h2>
                <div className="flex gap-3 mb-6">
                  <input
                    type="text"
                    value={askInput}
                    onChange={(e) => setAskInput(e.target.value)}
                    placeholder="Ask your AI coach..."
                    className="flex-1 px-5 py-4 border rounded-2xl"
                    onKeyPress={(e) => e.key === 'Enter' && askAI()}
                  />
                  <button onClick={askAI} className="px-8 py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl">
                    Ask
                  </button>
                </div>
                {askOutput && (
                  <div className="bg-teal-50 rounded-2xl p-6 whitespace-pre-wrap">
                    {askOutput}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* History & Progress */}
        {activeSection === 'history' && (
          <div className="min-h-screen px-6 py-20">
            <button onClick={() => setActiveSection('hero')} className="text-teal-500 mb-6">← Back</button>
            
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-4xl font-light">📜 Plan History & Progress</h2>
                {planHistory.length >= 1 && (
                  <button 
                    onClick={downloadProgressReport}
                    className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl"
                  >
                    <Download size={20} /> Download 3-Day Report
                  </button>
                )}
              </div>

              {/* Progress Summary */}
              {planHistory.length >= 1 && (
                <div className="bg-gradient-to-r from-purple-50 to-white rounded-3xl shadow-lg p-8 mb-6">
                  <h3 className="text-2xl font-light mb-4">📊 Progress Summary</h3>
                  <div className="bg-white rounded-2xl p-6 whitespace-pre-wrap text-sm">
                    {generateProgressReport()}
                  </div>
                </div>
              )}
              
              {planHistory.length === 0 ? (
                <div className="bg-gray-50 rounded-3xl p-10 text-center">
                  <p className="text-gray-500 font-light text-lg">No plans yet. Generate your first daily plan!</p>
                  <button onClick={() => setActiveSection('coach')} className="mt-6 px-8 py-3 bg-teal-500 text-white rounded-full">
                    Create Your First Plan
                  </button>
                </div>
              ) : (
                planHistory.map(plan => {
                  const totalItems = plan.planItems.length;
                  const completedItems = plan.completedCount || 0;
                  const percentage = totalItems > 0 ? ((completedItems / totalItems) * 100).toFixed(0) : 0;
                  
                  return (
                    <div key={plan.id} className="bg-white rounded-3xl shadow-lg p-8">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-2xl font-light text-gray-900">{plan.dateString}</h3>
                          <p className="text-sm text-gray-500">Generated at {new Date(plan.date).toLocaleTimeString()}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-light text-teal-600">{percentage}%</div>
                          <div className="text-sm text-gray-600">{completedItems}/{totalItems} completed</div>
                        </div>
                      </div>
                      
                      <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
                        <div 
                          className="bg-teal-500 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {plan.planItems.map(item => (
                          <label key={item.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-all">
                            <input
                              type="checkbox"
                              checked={item.completed}
                              onChange={() => togglePlanItem(plan.id, item.id)}
                              className="w-5 h-5 mt-0.5 text-teal-500 rounded"
                            />
                            <span className={`flex-1 text-gray-800 ${item.completed ? 'line-through text-gray-400' : ''}`}>
                              {item.text}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RegretLater;