import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Grid,
  Divider,
  Alert,
  AlertTitle,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  useTheme,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  SmartToy as AgentIcon,
  WbSunny as WeatherIcon,
  Groups as CrowdIcon,
  Lightbulb as InsightIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
} from '@mui/icons-material';

const AutonomousAgentInsights = ({ agentData }) => {
  const theme = useTheme();

  if (!agentData) {
    return null;
  }

  const { confidenceScore, insights, toolsUsed, recommendations } = agentData;

  const getConfidenceColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getConfidenceMessage = (score) => {
    if (score >= 80) return 'High confidence in recommendations';
    if (score >= 60) return 'Moderate confidence in recommendations';
    return 'Low confidence - verify recommendations';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return <WarningIcon color="error" />;
      case 'medium': return <InfoIcon color="warning" />;
      case 'low': return <InfoIcon color="info" />;
      default: return <CheckIcon />;
    }
  };

  return (
    <Card sx={{ mb: 4, borderRadius: 3, overflow: 'hidden' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <AgentIcon sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
          <Box>
            <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
              Autonomous Agent Insights
            </Typography>
            <Typography variant="body2" color="text.secondary">
              AI-powered analysis and recommendations for your trip
            </Typography>
          </Box>
        </Box>

        {/* Confidence Score */}
        <Alert 
          severity={getConfidenceColor(confidenceScore)}
          sx={{ mb: 3 }}
          icon={<AgentIcon />}
        >
          <AlertTitle>Agent Confidence: {confidenceScore}%</AlertTitle>
          {getConfidenceMessage(confidenceScore)}
        </Alert>

        {/* Tools Used */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            Analysis Tools Used:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {toolsUsed.map((tool, index) => (
              <Chip
                key={index}
                label={tool.replace('Tool', '')}
                variant="outlined"
                size="small"
                icon={<AgentIcon fontSize="small" />}
              />
            ))}
          </Box>
        </Box>

        {/* Key Insights */}
        {insights && (
          <Accordion defaultExpanded sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                <InsightIcon sx={{ mr: 1 }} />
                Key Insights
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                {insights.weatherSummary && (
                  <Grid item xs={12} md={6}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                      <WeatherIcon sx={{ mr: 1, mt: 0.5, color: 'warning.main' }} />
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          Weather Analysis
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {insights.weatherSummary}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
                
                {insights.crowdStrategy && (
                  <Grid item xs={12} md={6}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                      <CrowdIcon sx={{ mr: 1, mt: 0.5, color: 'info.main' }} />
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          Crowd Strategy
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {insights.crowdStrategy}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
                
                
                
                {insights.overallStrategy && (
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                      <InsightIcon sx={{ mr: 1, mt: 0.5, color: 'primary.main' }} />
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          Overall Strategy
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {insights.overallStrategy}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Recommendations */}
        {recommendations && recommendations.length > 0 && (
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  <InsightIcon sx={{ mr: 1 }} />
                  Actionable Recommendations
                </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <List>
                {recommendations.map((rec, index) => (
                  <ListItem key={index} sx={{ py: 1, px: 0 }}>
                    <ListItemIcon>
                      {getPriorityIcon(rec.priority)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {rec.action}
                          </Typography>
                          <Chip
                            label={rec.priority}
                            size="small"
                            color={getPriorityColor(rec.priority)}
                            variant="outlined"
                          />
                        </Box>
                      }
                      secondary={
                        <Typography variant="body2" color="text.secondary">
                          {rec.reason}
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        )}

        <Divider sx={{ my: 3 }} />
        
        <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          These insights are generated by our autonomous AI agent using real-time data analysis. 
          Always verify critical information and use your judgment when making travel decisions.
        </Typography>
      </CardContent>
    </Card>
  );
};

export default AutonomousAgentInsights;
