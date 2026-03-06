import React, { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import ReflectiveJournaling from '../components/ReflectiveJournaling';
import HabitTracker from '../components/HabitTracker';
import MoodAnalytics from '../components/MoodAnalytics';
import SettingsPage from '../components/SettingsPage';
import GoalSetting from '../components/GoalSetting';
import CommunityFeed from '../components/CommunityFeed';
import ComingSoon from '../components/ComingSoon';

export default function Dashboard() {
  const [activeFeature, setActiveFeature] = useState('journal');

  const renderFeature = () => {
    switch (activeFeature) {
      case 'journal':
        return <ReflectiveJournaling />;
      case 'habits':
        return <HabitTracker />;
      case 'analytics':
        return <MoodAnalytics />;
      case 'goals':
        return <GoalSetting />;
      case 'community':
        return <CommunityFeed />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <ReflectiveJournaling />;
    }
  };

  return (
    <DashboardLayout activeFeature={activeFeature} onFeatureChange={setActiveFeature}>
      {renderFeature()}
    </DashboardLayout>
  );
}
