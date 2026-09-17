import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent, CardFooter } from '../components/ui/Card';
import { Container } from '../components/ui/Container';
import { Divider } from '../components/ui/Divider';
import { Tag } from '../components/ui/Tag';
import { Avatar } from '../components/ui/Avatar';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Modal } from '../components/ui/Modal';
import { Toast } from '../components/ui/Toast';
import { ProgressBar } from '../components/game/ProgressBar';
import { XPBar } from '../components/game/XPBar';
import { HeartCounter } from '../components/game/HeartCounter';
import { Streak } from '../components/game/Streak';
import { Badge } from '../components/game/Badge';
import { ModuleNode } from '../components/game/ModuleNode';
import { ActivityOption } from '../components/game/ActivityOption';
import { FeedbackPanel } from '../components/game/FeedbackPanel';
import { MascotBubble } from '../components/game/MascotBubble';
import { GamePanel, GamePanelHeader, GamePanelContent } from '../components/game/GamePanel';
import { Settings, Play, ShieldAlert, Check } from 'lucide-react';

export function DesignSystem() {
  const [modalOpen, setModalOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  return (
    <Container className="py-12 bg-pc-off-white min-h-screen">
      <SectionHeader 
        title="PlayClean Design System" 
        subtitle="Phase 1 Visual Foundation"
      />
      <Divider className="my-8" />
      
      {/* Typography */}
      <section className="mb-12">
        <h3 className="text-h3 mb-4">Typography</h3>
        <div className="space-y-4">
          <h1 className="text-display">Display Text</h1>
          <h1 className="text-h1">Heading 1</h1>
          <h2 className="text-h2">Heading 2</h2>
          <h3 className="text-h3">Heading 3</h3>
          <p className="text-body">Body Text - PlayClean should feel like a real game that happens to teach athletes about anti-doping.</p>
          <p className="text-caption">Caption Text - Small supporting information.</p>
          <p className="text-game-label">Game Label</p>
          <p className="text-xp">500 XP</p>
        </div>
      </section>

      {/* Buttons */}
      <section className="mb-12">
        <h3 className="text-h3 mb-4">Buttons</h3>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary">Primary Action</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost Button</Button>
          <Button variant="success">Success</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" disabled>Disabled</Button>
        </div>
      </section>

      {/* Game Components */}
      <section className="mb-12">
        <h3 className="text-h3 mb-4">Game Elements</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card>
            <CardHeader><h3 className="text-h3 m-0">Progress & Stats</h3></CardHeader>
            <CardContent className="space-y-6">
              <XPBar currentXP={450} nextLevelXP={1000} level={4} />
              <div className="flex items-center gap-4">
                <HeartCounter currentHearts={2} maxHearts={3} />
                <Streak days={12} />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader><h3 className="text-h3 m-0">Badges & Nodes</h3></CardHeader>
            <CardContent className="flex flex-wrap gap-6 items-center">
              <Badge name="Clean Start" isEarned={true} color="orange" />
              <Badge name="Supplement Pro" isEarned={false} />
              <ModuleNode status="completed" label="Basics" />
              <ModuleNode status="available" label="Nutrition" isActive />
              <ModuleNode status="locked" label="Scenarios" />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Activities */}
      <section className="mb-12">
        <h3 className="text-h3 mb-4">Activities & Panels</h3>
        <GamePanel>
          <GamePanelHeader>
            <h3 className="text-h3 m-0">Quiz Time</h3>
            <Tag variant="orange">1/5</Tag>
          </GamePanelHeader>
          <GamePanelContent className="space-y-4">
            <p className="text-h3">Is Caffeine prohibited in-competition?</p>
            <ActivityOption number="A" label="Yes, it's always prohibited." />
            <ActivityOption number="B" label="No, it's currently on the monitoring program." isSelected />
            <ActivityOption number="C" label="Only in certain sports." disabled />
          </GamePanelContent>
        </GamePanel>
      </section>

      {/* Mascot */}
      <section className="mb-12">
        <h3 className="text-h3 mb-4">Mascot Dialogue</h3>
        <div className="space-y-6">
          <MascotBubble message="Welcome back to PlayClean! Ready to learn?" position="left" />
          <MascotBubble message="That's correct! You earned +50 XP!" position="right" />
        </div>
      </section>

      {/* Overlays */}
      <section className="mb-12">
        <h3 className="text-h3 mb-4">Overlays</h3>
        <div className="flex gap-4">
          <Button onClick={() => setModalOpen(true)}>Open Modal</Button>
          <Button variant="secondary" onClick={() => setToastOpen(true)}>Show Toast</Button>
          <Button variant="success" onClick={() => setFeedbackOpen(true)}>Show Feedback Panel</Button>
        </div>
      </section>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Important Info">
        <p className="text-body mb-6">This is how a modal looks in the new PlayClean design system. Notice the warm background and rounded corners.</p>
        <Button fullWidth onClick={() => setModalOpen(false)}>Got it</Button>
      </Modal>

      <Toast 
        isVisible={toastOpen} 
        onClose={() => setToastOpen(false)} 
        message="Your progress has been saved!" 
        type="success" 
      />

      <FeedbackPanel 
        isOpen={feedbackOpen}
        isCorrect={true}
        message="You correctly identified the rule."
        onContinue={() => setFeedbackOpen(false)}
      />
    </Container>
  );
}

export default DesignSystem;
