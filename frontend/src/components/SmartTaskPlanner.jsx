import React, { useState } from 'react';
import { Calendar, Clock, AlertCircle, CheckCircle2, Loader2, GitBranch, Target, Download } from 'lucide-react';

// Improved backend function: returns different plans based on goal
const generateTaskPlan = async (goal, deadline, context) => {
  await new Promise(resolve => setTimeout(resolve, 1500));
  const mockPlans = {
    "launch a product": {
      projectName: "Product Launch",
      totalDuration: "14 days",
      phases: [
        {
          phase: "Planning & Preparation",
          duration: "3 days",
          tasks: [
            {
              id: 1,
              name: "Define product requirements and features",
              duration: "1 day",
              dependencies: [],
              priority: "Critical",
              estimatedHours: 8,
              assignee: "Product Team"
            },
            {
              id: 2,
              name: "Create product roadmap and milestones",
              duration: "1 day",
              dependencies: [1],
              priority: "Critical",
              estimatedHours: 6,
              assignee: "Project Manager"
            },
            {
              id: 3,
              name: "Set up project management tools and workflows",
              duration: "0.5 days",
              dependencies: [2],
              priority: "High",
              estimatedHours: 4,
              assignee: "DevOps"
            }
          ]
        },
        {
          phase: "Development & Testing",
          duration: "7 days",
          tasks: [
            {
              id: 4,
              name: "Develop core product features",
              duration: "4 days",
              dependencies: [3],
              priority: "Critical",
              estimatedHours: 32,
              assignee: "Development Team"
            },
            {
              id: 5,
              name: "Implement user interface and UX",
              duration: "3 days",
              dependencies: [3],
              priority: "Critical",
              estimatedHours: 24,
              assignee: "Design & Frontend Team"
            },
            {
              id: 6,
              name: "Conduct internal testing and QA",
              duration: "2 days",
              dependencies: [4, 5],
              priority: "Critical",
              estimatedHours: 16,
              assignee: "QA Team"
            },
            {
              id: 7,
              name: "Fix critical bugs and issues",
              duration: "1 day",
              dependencies: [6],
              priority: "Critical",
              estimatedHours: 8,
              assignee: "Development Team"
            }
          ]
        },
        {
          phase: "Marketing & Launch Preparation",
          duration: "4 days",
          tasks: [
            {
              id: 8,
              name: "Create marketing materials and landing page",
              duration: "3 days",
              dependencies: [2],
              priority: "High",
              estimatedHours: 20,
              assignee: "Marketing Team"
            },
            {
              id: 9,
              name: "Set up analytics and tracking",
              duration: "1 day",
              dependencies: [5],
              priority: "High",
              estimatedHours: 6,
              assignee: "Analytics Team"
            },
            {
              id: 10,
              name: "Prepare customer support documentation",
              duration: "2 days",
              dependencies: [4],
              priority: "Medium",
              estimatedHours: 12,
              assignee: "Support Team"
            }
          ]
        },
        {
          phase: "Launch & Post-Launch",
          duration: "3 days",
          tasks: [
            {
              id: 11,
              name: "Deploy to production environment",
              duration: "0.5 days",
              dependencies: [7, 9],
              priority: "Critical",
              estimatedHours: 4,
              assignee: "DevOps Team"
            },
            {
              id: 12,
              name: "Execute launch marketing campaign",
              duration: "1 day",
              dependencies: [8, 11],
              priority: "Critical",
              estimatedHours: 8,
              assignee: "Marketing Team"
            },
            {
              id: 13,
              name: "Monitor performance and user feedback",
              duration: "3 days",
              dependencies: [11],
              priority: "High",
              estimatedHours: 24,
              assignee: "Full Team"
            },
            {
              id: 14,
              name: "Address immediate post-launch issues",
              duration: "2 days",
              dependencies: [13],
              priority: "High",
              estimatedHours: 16,
              assignee: "Development & Support"
            }
          ]
        }
      ],
      insights: [
        "Critical path: Requirements → Roadmap → Development → Testing → Deployment → Launch",
        "Marketing activities can run parallel to development to save time",
        "Built-in 1-day buffer for unexpected issues",
        "Consider soft launch to beta users 2 days before official launch"
      ]
    }
  };
  const lowerGoal = goal.toLowerCase();
  if (lowerGoal.includes("product") || lowerGoal.includes("launch")) {
    return mockPlans["launch a product"];
  }
  // Default fallback plan
  return {
    projectName: goal,
    totalDuration: deadline || "Not specified",
    phases: [
      {
        phase: "Planning",
        duration: "20% of timeline",
        tasks: [
          {
            id: 1,
            name: "Define objectives and scope",
            duration: "1-2 days",
            dependencies: [],
            priority: "Critical",
            estimatedHours: 8,
            assignee: "Team Lead"
          },
          {
            id: 2,
            name: "Research and gather requirements",
            duration: "2-3 days",
            dependencies: [1],
            priority: "High",
            estimatedHours: 16,
            assignee: "Research Team"
          }
        ]
      },
      {
        phase: "Execution",
        duration: "60% of timeline",
        tasks: [
          {
            id: 3,
            name: "Execute core activities",
            duration: "Variable",
            dependencies: [2],
            priority: "Critical",
            estimatedHours: 40,
            assignee: "Core Team"
          },
          {
            id: 4,
            name: "Review and iterate",
            duration: "Ongoing",
            dependencies: [3],
            priority: "High",
            estimatedHours: 20,
            assignee: "Full Team"
          }
        ]
      },
      {
        phase: "Completion",
        duration: "20% of timeline",
        tasks: [
          {
            id: 5,
            name: "Final review and quality check",
            duration: "1-2 days",
            dependencies: [4],
            priority: "Critical",
            estimatedHours: 8,
            assignee: "QA Team"
          },
          {
            id: 6,
            name: "Delivery and documentation",
            duration: "1 day",
            dependencies: [5],
            priority: "High",
            estimatedHours: 6,
            assignee: "Documentation Team"
          }
        ]
      }
    ],
    insights: [
      "This is a general template. Provide more specific goals for detailed planning.",
      "Consider breaking down large tasks into smaller, manageable subtasks",
      "Add context about team size and resources for better estimates"
    ]
  };
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'Critical': return 'text-red-600 bg-red-50';
    case 'High': return 'text-orange-600 bg-orange-50';
    case 'Medium': return 'text-yellow-600 bg-yellow-50';
    default: return 'text-gray-600 bg-gray-50';
  }
};

const SmartTaskPlanner = () => {
  const [goal, setGoal] = useState('');
  const [deadline, setDeadline] = useState('');
  const [context, setContext] = useState('');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activePhase, setActivePhase] = useState(0);

  const handleGeneratePlan = async () => {
    if (!goal.trim()) {
      alert('Please enter a goal');
      return;
    }
    setLoading(true);
    try {
      const generatedPlan = await generateTaskPlan(goal, deadline, context);
      setPlan(generatedPlan);
      setActivePhase(0);
    } catch (error) {
      console.error('Error generating plan:', error);
      alert('Failed to generate plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const exportToPlan = () => {
    if (!plan) return;
    let exportText = `PROJECT: ${plan.projectName}\n`;
    exportText += `TOTAL DURATION: ${plan.totalDuration}\n\n`;
    plan.phases.forEach((phase, idx) => {
      exportText += `\n=== PHASE ${idx + 1}: ${phase.phase} (${phase.duration}) ===\n\n`;
      phase.tasks.forEach(task => {
        exportText += `Task ${task.id}: ${task.name}\n`;
        exportText += `  Duration: ${task.duration}\n`;
        exportText += `  Priority: ${task.priority}\n`;
        exportText += `  Assigned to: ${task.assignee}\n`;
        exportText += `  Dependencies: ${task.dependencies.length > 0 ? task.dependencies.join(', ') : 'None'}\n\n`;
      });
    });
    exportText += `\n=== KEY INSIGHTS ===\n`;
    plan.insights.forEach((insight, idx) => {
      exportText += `${idx + 1}. ${insight}\n`;
    });
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.projectName.replace(/\s+/g, '_')}_plan.txt`;
    a.click();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 via-indigo-200 to-purple-100 p-2">
      <div className="w-full max-w-2xl bg-white/80 backdrop-blur-lg shadow-2xl rounded-3xl p-8 border border-indigo-200">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Target className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-0">
              Smart Task Planner
            </h1>
          </div>
          <p className="text-gray-600">AI-powered goal breakdown with timelines and dependencies</p>
        </div>

        {/* Input Section */}
        {!plan && (
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">
                What's your goal? *
              </label>
              <textarea
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full px-4 py-3 border-2 border-indigo-200 bg-indigo-50 rounded-xl focus:border-indigo-400 focus:outline-none resize-none text-md"
                placeholder="e.g., Launch a product in 2 weeks, Organize a conference, Learn web development..."
                rows={3}
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">
                Deadline (optional)
              </label>
              <input
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-4 py-3 border-2 border-purple-200 bg-purple-50 rounded-xl focus:border-purple-400 focus:outline-none text-md"
                placeholder="e.g., 2 weeks, 30 days, December 1st"
                type="text"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">
                Team Size (optional)
              </label>
              <input
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full px-4 py-3 border-2 border-blue-200 bg-blue-50 rounded-xl focus:border-blue-400 focus:outline-none text-md"
                placeholder="e.g., Solo, Small team (5), Large team (20)"
                type="text"
              />
            </div>
            {/* Button */}
            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="w-full py-4 mt-6 font-bold text-lg rounded-xl shadow-md bg-gradient-to-r from-indigo-500 to-purple-500 text-white flex items-center justify-center transition-all hover:scale-105 hover:shadow-xl gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Target className="w-5 h-5" />}
              Generate Smart Plan
            </button>
          </div>
        )}

        {/* Results Section */}
        {plan && (
          <div className="space-y-6 mt-8">
            {/* Plan Header */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">{plan.projectName}</h2>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>Total Duration: {plan.totalDuration}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <GitBranch className="w-4 h-4" />
                      <span>{plan.phases.length} Phases</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={exportToPlan}
                    className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                  <button
                    onClick={() => setPlan(null)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    New Plan
                  </button>
                </div>
              </div>
              {/* Phase Navigation */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {plan.phases.map((phase, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePhase(idx)}
                    className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                      activePhase === idx
                        ? 'bg-indigo-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {phase.phase}
                  </button>
                ))}
              </div>
            </div>
            {/* Active Phase Details */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {plan.phases[activePhase].phase}
                </h3>
                <p className="text-gray-600">Duration: {plan.phases[activePhase].duration}</p>
              </div>
              <div className="space-y-4">
                {plan.phases[activePhase].tasks.map((task) => (
                  <div
                    key={task.id}
                    className="border-2 border-gray-100 rounded-xl p-5 hover:border-indigo-200 transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="w-5 h-5 text-gray-400" />
                          <h4 className="font-semibold text-gray-800">{task.name}</h4>
                        </div>
                        <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {task.duration}
                          </div>
                          <div>👤 {task.assignee}</div>
                          <div>⏱️ ~{task.estimatedHours}h</div>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                    {task.dependencies.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <GitBranch className="w-4 h-4" />
                          <span>Depends on: Task {task.dependencies.join(', Task ')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            {/* Key Insights */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl shadow-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-800">Key Insights & Recommendations</h3>
              </div>
              <ul className="space-y-2">
                {plan.insights.map((insight, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-gray-700">
                    <span className="text-indigo-600 font-bold mt-1">•</span>
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartTaskPlanner;
