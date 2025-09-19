// Import tool classes
const WeatherTool = require('../tools/WeatherTool');
const PlacesTool = require('../tools/PlacesTool');
const TransportTool = require('../tools/TransportTool');
const CrowdPredictionTool = require('../tools/CrowdPredictionTool');

class AutonomousTripAgent {
  constructor() {
    this.tools = new Map(); // Available tools
    this.knowledgeBase = new Map(); // Agent's memory
    this.decisionHistory = []; // Track autonomous decisions
    this.toolsUsed = new Set(); // Track which tools were used
    this.initializeTools();
  }

  initializeTools() {
    // Register all available tools
    this.tools.set('weather', new WeatherTool());
    this.tools.set('places', new PlacesTool());
    this.tools.set('transport', new TransportTool());
    this.tools.set('crowds', new CrowdPredictionTool());
  }

  async processRequest(userInput) {
    console.log('🤖 Autonomous Agent processing request...');
    
    // Phase 1: Agent autonomously decides what information to gather
    const context = await this.autonomousResearch(userInput);
    console.log('🔍 Research phase completed');
    
    // Phase 2: Agent makes autonomous decisions
    const decisions = await this.autonomousDecisionMaking(context);
    console.log('🧠 Decision making phase completed');
    
    // Phase 3: Agent creates and optimizes plan
    const plan = await this.autonomousPlanning(decisions);
    console.log('📋 Planning phase completed');
    
    // Phase 4: Agent solves problems autonomously
    const finalPlan = await this.autonomousProblemSolving(plan);
    console.log('🔧 Problem solving phase completed');
    
    return {
      itinerary: finalPlan,
      insights: this.generateInsights(context, decisions),
      decisionHistory: this.decisionHistory,
      toolsUsed: Array.from(this.toolsUsed),
      confidenceScore: this.calculateConfidenceScore(finalPlan, context)
    };
  }

  async autonomousResearch(userInput) {
    console.log('🔍 Starting autonomous research...');
    
    const context = {
      userInput,
      researchData: new Map(),
      timestamp: new Date().toISOString()
    };

    // Agent autonomously determines what research to conduct
    const researchTasks = [
      { tool: 'weather', priority: 'high', reason: 'Weather impacts activity planning' },
      { tool: 'crowds', priority: 'high', reason: 'Crowd levels affect enjoyment' },
      { tool: 'places', priority: 'high', reason: 'Core destination information' }
    ];

    // Agent executes research in priority order
    for (const task of researchTasks) {
      try {
        console.log(`📊 Researching ${task.tool} (${task.priority} priority)`);
        const tool = this.tools.get(task.tool);
        const result = await tool.execute({
          destination: userInput.destination,
          startDate: userInput.startDate,
          endDate: userInput.endDate,
          interests: userInput.interests || [],
          budget: userInput.budget || 'mid-range'
        });
        
        context.researchData.set(task.tool, result);
        this.toolsUsed.add(task.tool);
        
        console.log(`✅ ${task.tool} research completed`);
      } catch (error) {
        console.error(`❌ ${task.tool} research failed:`, error.message);
        // Agent continues with other research even if one fails
      }
    }

    return context;
  }

  async autonomousDecisionMaking(context) {
    console.log('🧠 Starting autonomous decision making...');
    
    const decisions = {
      timing: await this.makeTimingDecisions(context),
      activities: await this.makeActivityDecisions(context),
      budget: await this.makeBudgetDecisions(context),
      contingencies: await this.makeContingencyDecisions(context)
    };

    // Record decisions for transparency
    this.decisionHistory.push({
      phase: 'decision_making',
      decisions,
      timestamp: new Date().toISOString()
    });

    return decisions;
  }

  async makeTimingDecisions(context) {
    console.log('⏰ Making timing decisions...');
    
    const weatherData = context.researchData.get('weather');
    const crowdData = context.researchData.get('crowds');
    
    const timingDecisions = [];
    
    // Agent analyzes weather patterns for optimal timing
    if (weatherData && weatherData.analysis) {
      if (weatherData.analysis.outdoorActivities.score < 0.5) {
        timingDecisions.push({
          type: 'weather_adjustment',
          action: 'Prioritize indoor activities during poor weather',
          reason: `Weather score: ${weatherData.analysis.outdoorActivities.score}`,
          priority: 'high'
        });
      }
    }
    
    // Agent analyzes crowd patterns
    if (crowdData && crowdData.strategies) {
      timingDecisions.push(...crowdData.strategies);
    }
    
    return timingDecisions;
  }

  async makeActivityDecisions(context) {
    console.log('🎯 Making activity decisions...');
    
    const activityDecisions = [];
    const weatherData = context.researchData.get('weather');
    const crowdData = context.researchData.get('crowds');
    
    // Agent makes activity recommendations based on research
    if (weatherData && weatherData.recommendations) {
      activityDecisions.push(...weatherData.recommendations);
    }
    
    // Agent adds crowd-based activity adjustments
    if (crowdData && crowdData.optimalTimes) {
      crowdData.optimalTimes.forEach(time => {
        activityDecisions.push({
          type: 'crowd_optimization',
          action: `Visit popular attractions ${time.time}`,
          reason: `Lower crowd levels expected`,
          priority: 'medium'
        });
      });
    }
    
    return activityDecisions;
  }

  async makeBudgetDecisions(context) {
    console.log('💰 Making budget decisions...');
    
    const budgetDecisions = [];
    
    // General budget considerations
    budgetDecisions.push({
      type: 'budget_planning',
      action: 'Plan for accommodation, meals, activities, and transportation',
      reason: 'Comprehensive budget planning ensures a stress-free trip',
      priority: 'medium'
    });
    
    return budgetDecisions;
  }

  async makeContingencyDecisions(context) {
    console.log('🛡️ Making contingency decisions...');
    
    const contingencyDecisions = [];
    const weatherData = context.researchData.get('weather');
    
    // Agent plans for weather contingencies
    if (weatherData && weatherData.analysis) {
      if (weatherData.analysis.indoorBackup) {
        contingencyDecisions.push({
          type: 'weather_contingency',
          action: 'Prepare indoor backup activities',
          reason: 'Weather may require indoor alternatives',
          priority: 'high'
        });
      }
    }
    
    // Agent adds general contingencies
    contingencyDecisions.push({
      type: 'general_contingency',
      action: 'Build in flexible time slots',
      reason: 'Allow for spontaneous discoveries and delays',
      priority: 'medium'
    });
    
    return contingencyDecisions;
  }

  async autonomousPlanning(decisions) {
    console.log('📋 Starting autonomous planning...');
    
    // This is where the agent would create the actual itinerary
    // For now, we'll integrate with the existing Gemini API
    // but enhance it with our autonomous research and decisions
    
    const planningContext = {
      decisions,
      researchData: this.knowledgeBase,
      agentInsights: this.generateAgentInsights(decisions)
    };
    
    return planningContext;
  }

  async autonomousProblemSolving(plan) {
    console.log('🔧 Starting autonomous problem solving...');
    
    // Agent detects and solves potential problems
    const problems = this.detectProblems(plan);
    const solutions = [];
    
    for (const problem of problems) {
      const solution = await this.solveProblem(problem);
      solutions.push(solution);
    }
    
    return {
      ...plan,
      problemSolutions: solutions
    };
  }

  detectProblems(plan) {
    const problems = [];
    
    // Detect timing conflicts
    if (plan.decisions && plan.decisions.timing) {
      const timingConflicts = plan.decisions.timing.filter(d => d.type === 'timing_conflict');
      if (timingConflicts.length > 0) {
        problems.push({
          type: 'timing_conflict',
          severity: 'high',
          description: 'Multiple activities scheduled at same time',
          conflicts: timingConflicts
        });
      }
    }
    
    // Detect budget issues
    if (plan.decisions && plan.decisions.budget) {
      const budgetIssues = plan.decisions.budget.filter(d => d.type === 'budget_overrun');
      if (budgetIssues.length > 0) {
        problems.push({
          type: 'budget_issue',
          severity: 'medium',
          description: 'Budget may be exceeded',
          issues: budgetIssues
        });
      }
    }
    
    return problems;
  }

  async solveProblem(problem) {
    console.log(`🔧 Solving problem: ${problem.type}`);
    
    switch (problem.type) {
      case 'timing_conflict':
        return {
          type: 'timing_resolution',
          action: 'Reorder activities to avoid conflicts',
          solution: 'Adjust schedule to space out activities',
          priority: 'high'
        };
        
      case 'budget_issue':
        return {
          type: 'budget_resolution',
          action: 'Find cost-effective alternatives',
          solution: 'Replace expensive activities with budget-friendly options',
          priority: 'medium'
        };
        
      default:
        return {
          type: 'general_resolution',
          action: 'Apply general problem-solving approach',
          solution: 'Use flexible planning to accommodate issues',
          priority: 'low'
        };
    }
  }

  generateInsights(context, decisions) {
    const insights = {
      weatherSummary: this.generateWeatherSummary(context),
      crowdStrategy: this.generateCrowdStrategy(context),
      budgetConsiderations: this.generateBudgetSummary(context),
      overallStrategy: this.generateOverallStrategy(decisions)
    };
    
    return insights;
  }

  generateWeatherSummary(context) {
    const weatherData = context.researchData.get('weather');
    if (!weatherData) return 'Weather data not available';
    
    return `Weather conditions analyzed: ${weatherData.analysis?.outdoorActivities?.description || 'No specific weather guidance'}`;
  }

  generateCrowdStrategy(context) {
    const crowdData = context.researchData.get('crowds');
    if (!crowdData) return 'Crowd data not available';
    
    return `Crowd optimization strategy: ${crowdData.strategies?.length || 0} recommendations generated`;
  }

  generateBudgetSummary(context) {
    return 'Budget planning includes accommodation, meals, activities, and transportation considerations';
  }

  generateOverallStrategy(decisions) {
    const totalDecisions = Object.values(decisions).flat().length;
    const highPriorityDecisions = Object.values(decisions).flat().filter(d => d.priority === 'high').length;
    
    return `Agent generated ${totalDecisions} autonomous decisions with ${highPriorityDecisions} high-priority optimizations`;
  }

  generateAgentInsights(decisions) {
    return {
      totalDecisions: Object.values(decisions).flat().length,
      highPriorityActions: Object.values(decisions).flat().filter(d => d.priority === 'high'),
      optimizationAreas: this.identifyOptimizationAreas(decisions),
      confidenceFactors: this.calculateConfidenceFactors(decisions)
    };
  }

  identifyOptimizationAreas(decisions) {
    const areas = new Set();
    Object.values(decisions).flat().forEach(decision => {
      areas.add(decision.type);
    });
    return Array.from(areas);
  }

  calculateConfidenceFactors(decisions) {
    const factors = {
      dataAvailability: this.toolsUsed.size / 4, // 4 total tools
      decisionQuality: this.assessDecisionQuality(decisions),
      coverageCompleteness: this.assessCoverageCompleteness(decisions)
    };
    
    return factors;
  }

  assessDecisionQuality(decisions) {
    // Simple heuristic: more decisions with high priority = better quality
    const totalDecisions = Object.values(decisions).flat().length;
    const highPriorityDecisions = Object.values(decisions).flat().filter(d => d.priority === 'high').length;
    return totalDecisions > 0 ? highPriorityDecisions / totalDecisions : 0;
  }

  assessCoverageCompleteness(decisions) {
    // Assess how many different decision types were made
    const decisionTypes = new Set();
    Object.values(decisions).flat().forEach(decision => {
      decisionTypes.add(decision.type);
    });
    
    // Expected decision types for comprehensive coverage
    const expectedTypes = ['weather_adjustment', 'crowd_optimization', 'budget_allocation', 'contingency_planning'];
    return decisionTypes.size / expectedTypes.length;
  }

  calculateConfidenceScore(plan, context) {
    const factors = this.calculateConfidenceFactors(plan.decisions || {});
    
    // Weighted confidence calculation
    const confidence = 
      (factors.dataAvailability * 0.3) +
      (factors.decisionQuality * 0.4) +
      (factors.coverageCompleteness * 0.3);
    
    // Ensure confidence is capped at 100%
    const finalConfidence = Math.min(confidence, 1.0);
    
    return Math.round(finalConfidence * 100);
  }
}

// Export the class
module.exports = AutonomousTripAgent;
