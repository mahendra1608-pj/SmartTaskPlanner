from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timedelta
import os
import json
from openai import OpenAI

app = FastAPI(title="Smart Task Planner API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Models
class Task(BaseModel):
    id: int
    name: str
    duration: str
    dependencies: List[int] = []
    priority: str = Field(..., description="Critical, High, Medium, or Low")
    estimated_hours: int
    assignee: str
    description: Optional[str] = None

class Phase(BaseModel):
    phase: str
    duration: str
    tasks: List[Task]

class TaskPlan(BaseModel):
    project_name: str
    total_duration: str
    phases: List[Phase]
    insights: List[str]
    created_at: datetime = Field(default_factory=datetime.now)

class PlanRequest(BaseModel):
    goal: str = Field(..., min_length=5, description="The goal to be broken down")
    deadline: Optional[str] = Field(None, description="Target deadline")
    context: Optional[str] = Field(None, description="Additional context (team size, resources, etc.)")
    detail_level: Optional[str] = Field("detailed", description="brief, standard, or detailed")

class PlanResponse(BaseModel):
    success: bool
    plan: Optional[TaskPlan] = None
    error: Optional[str] = None
    processing_time: float

def create_planning_prompt(goal: str, deadline: Optional[str], context: Optional[str], detail_level: str) -> str:
    prompt = f"""You are an expert project manager and task planner with years of experience in breaking down complex goals into actionable tasks.

GOAL: {goal}
DEADLINE: {deadline or "Not specified - suggest a reasonable timeline based on goal complexity"}
CONTEXT: {context or "Standard team and resources"}
DETAIL LEVEL: {detail_level}

Your task is to create a comprehensive, realistic project plan. Analyze this goal deeply and provide:

1. STRUCTURE YOUR RESPONSE AS VALID JSON (no markdown, no code blocks, just pure JSON):
{{
  "project_name": "Concise, professional project name",
  "total_duration": "X days/weeks/months (be specific)",
  "phases": [
    {{
      "phase": "Phase name (e.g., Planning & Research, Development, Testing, Launch)",
      "duration": "X days",
      "tasks": [
        {{
          "id": 1,
          "name": "Specific, actionable task name",
          "duration": "X days/hours",
          "dependencies": [],
          "priority": "Critical/High/Medium/Low",
          "estimated_hours": 8,
          "assignee": "Specific role or team",
          "description": "Clear description of what needs to be done"
        }}
      ]
    }}
  ],
  "insights": [
    "Critical path identification",
    "Risk factors and mitigation strategies",
    "Resource allocation recommendations",
    "Parallelization opportunities",
    "Key success factors"
  ]
}}

2. PLANNING PRINCIPLES TO FOLLOW:
   ✓ Break into 3-6 logical phases based on project lifecycle
   ✓ Each phase should have 3-8 specific, measurable tasks
   ✓ Tasks must be actionable (start with verbs: Create, Develop, Review, etc.)
   ✓ Include realistic time estimates (don't be too optimistic)
   ✓ Map dependencies clearly (which tasks block others)
   ✓ Assign appropriate priorities based on impact and urgency
   ✓ Consider resource constraints and team capacity

3. DEPENDENCY LOGIC:
   - Task IDs must be sequential (1, 2, 3, ...)
   - Dependencies reference prior task IDs only
   - Identify true blockers vs. nice-to-haves
   - Enable parallel work where possible

4. TIME ESTIMATION:
   - Be realistic, not optimistic
   - Include buffer time (15-20% overhead)
   - Consider learning curves and unknowns
   - Account for meetings, reviews, and iterations
   - Estimated_hours should reflect actual work time (not calendar days)

5. PRIORITY ASSIGNMENT:
   - Critical: Must be done, blocks other work, high impact
   - High: Important for success, some flexibility
   - Medium: Valuable but not blocking
   - Low: Nice to have, can be deferred

6. INSIGHTS SHOULD INCLUDE:
   - Critical path (longest dependent chain)
   - Major risks and how to mitigate them
   - Opportunities for parallel execution
   - Resource bottlenecks
   - Quick wins vs. long-term investments
   - Key milestones and checkpoints

IMPORTANT: 
- Return ONLY valid JSON, no extra text
- Ensure all task IDs are unique and sequential
- Dependencies must reference existing task IDs only
- Be specific and practical, not generic
- Consider the actual deadline if provided"""
    return prompt

async def generate_plan_with_openai(goal: str, deadline: Optional[str], context: Optional[str], detail_level: str) -> TaskPlan:
    prompt = create_planning_prompt(goal, deadline, context, detail_level)
    try:
        response = client.chat.completions.create(
            model="gpt-4-turbo-preview",
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert project manager who creates detailed, realistic project plans. You always respond with valid JSON only, no markdown formatting or code blocks."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_tokens=3000,
            response_format={"type": "json_object"}
        )
        response_text = response.choices[0].message.content
        plan_data = json.loads(response_text)
        if "created_at" not in plan_data:
            plan_data["created_at"] = datetime.now()
        plan = TaskPlan(**plan_data)
        return plan
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse LLM response: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM generation failed: {str(e)}")

@app.get("/")
async def root():
    return {
        "status": "online",
        "service": "Smart Task Planner API",
        "version": "1.0.0",
        "llm_provider": "OpenAI GPT-4",
        "endpoints": {
            "generate_plan": "/generate-plan",
            "analyze_dependencies": "/analyze-dependencies",
            "estimate_completion": "/estimate-completion",
            "health": "/health"
        }
    }

@app.get("/health")
async def health_check():
    try:
        test_response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": "test"}],
            max_tokens=5
        )
        llm_status = "operational"
    except:
        llm_status = "unavailable"
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "llm_status": llm_status,
        "llm_provider": "OpenAI"
    }

@app.post("/generate-plan", response_model=PlanResponse)
async def generate_plan(request: PlanRequest):
    start_time = datetime.now()
    try:
        if len(request.goal) < 5:
            raise HTTPException(status_code=400, detail="Goal must be at least 5 characters")
        plan = await generate_plan_with_openai(
            goal=request.goal,
            deadline=request.deadline,
            context=request.context,
            detail_level=request.detail_level
        )
        processing_time = (datetime.now() - start_time).total_seconds()
        return PlanResponse(
            success=True,
            plan=plan,
            processing_time=processing_time
        )
    except HTTPException as he:
        raise he
    except Exception as e:
        processing_time = (datetime.now() - start_time).total_seconds()
        return PlanResponse(
            success=False,
            error=str(e),
            processing_time=processing_time
        )

# ... (other endpoints as in your original code)
