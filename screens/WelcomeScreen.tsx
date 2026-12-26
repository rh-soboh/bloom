import { useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check, ChevronDown, Sprout } from 'lucide-react-native';
import { Animated, Image, Platform, Pressable, SafeAreaView, ScrollView, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { BloomLogo } from '../components/BloomLogo';
import { styles } from '../design/styles/welcomeStyles';
import { colors } from '../design/theme';

type Props = {
  onCreateAccount: () => void;
  onLogin: () => void;
};

const scenarios = [
  { time: 'A slower morning', title: 'Start with one small thing.', color: colors.greenSoft },
  { time: 'A midday reset', title: 'Take a breath between tasks.', color: colors.lavender },
  { time: 'A softer evening', title: 'Notice what went well today.', color: colors.peachSoft },
];

const journeyCards = [
  { tag: '01 · BEGIN GENTLY', title: 'Choose a few habits that feel doable.', body: 'Make a routine around your real day, with room to keep it simple.', color: colors.greenSoft },
  { tag: '02 · FIND YOUR RHYTHM', title: 'Come back without the pressure.', body: 'A missed day is just a day. Pick up where you are and keep going.', color: colors.lavender },
  { tag: '03 · NOTICE THE CHANGE', title: 'See small wins add up.', body: 'Your progress gives you a kinder picture of the effort you are making.', color: colors.peachSoft },
];

const questions = [
  { question: 'Do I need to be good at routines already?', answer: 'No. Bloom is made for starting small and adjusting as you learn what works.' },
  { question: 'Can I change my habits later?', answer: 'Yes. You can edit your routines and habits whenever your needs change.' },
  { question: 'Does Bloom judge missed days?', answer: 'No. Progress is here to help you notice your effort, not to make you feel behind.' },
];

export function WelcomeScreen({ onCreateAccount, onLogin }: Props) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const [contentHeight, setContentHeight] = useState(1);
  const [viewportHeight, setViewportHeight] = useState(1);
  const [journeyCardLayouts, setJourneyCardLayouts] = useState<{ y: number; height: number }[]>([]);
  const scrollY = useRef(new Animated.Value(0)).current;

  const handleScroll = useMemo(() => Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: Platform.OS !== 'web',
      listener: (event) => updateScrollProgress((event as NativeSyntheticEvent<NativeScrollEvent>).nativeEvent.contentOffset.y),
    },
  ), [scrollY, contentHeight, viewportHeight]);

  function updateScrollProgress(offset: number) {
    setScrollProgress(Math.max(0, Math.min(1, offset / Math.max(1, contentHeight - viewportHeight))));
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.ScrollView
        contentContainerStyle={styles.page}
        onContentSizeChange={(_width, height) => setContentHeight(height)}
        onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.navWrap}>
          <View style={styles.nav}>
            <BloomLogo compact />
            <Pressable accessibilityRole="button" onPress={onLogin} style={styles.navLogin}>
              <Text style={styles.navLoginText}>Log in</Text>
              <ArrowRight color={colors.text} size={15} />
            </Pressable>
          </View>
        </View>

        <View style={styles.hero}>
          <View pointerEvents="none" style={[styles.blob, styles.blobPeach]} />
          <View pointerEvents="none" style={[styles.blob, styles.blobLavender]} />
          <View style={styles.heroCopy}>
            <View style={styles.badge}>
              <Sprout color={colors.green} size={15} />
              <Text style={styles.badgeText}>A GENTLER WAY TO GROW</Text>
            </View>
            <Text accessibilityRole="header" style={styles.title}>Make space for{`\n`}small <Text style={styles.titleAccent}>good things.</Text></Text>
            <Text style={styles.description}>Build routines that fit your life, and celebrate the little moments that move you forward.</Text>
            <View style={styles.heroActions}>
              <Pressable accessibilityRole="button" onPress={onCreateAccount} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Start your journey</Text>
                <ArrowRight color={colors.text} size={17} />
              </Pressable>
              <Text style={styles.note}>Free to begin · progress at your own pace</Text>
            </View>
          </View>
          <View style={styles.heroVisual}>
            <Image accessibilityLabel="A small plant beside a habit journal" resizeMode="cover" source={require('../assets/bloom-welcome.png')} style={styles.illustration} />
            <View style={styles.visualNote}>
              <View style={styles.visualCheck}><Check color={colors.text} size={14} strokeWidth={2.5} /></View>
              <View style={styles.visualNoteCopy}>
                <Text style={styles.visualNoteTitle}>Today counts</Text>
                <Text style={styles.visualNoteText}>One kind choice at a time</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.scrollSignal}>
          <Text style={styles.eyebrow}>A LITTLE MORE ABOUT BLOOM</Text>
          <Svg accessibilityLabel="Page journey progress" height={10} width={90} viewBox="0 0 100 8">
            <Path d="M2 4H98" fill="none" stroke={colors.border} strokeWidth={2} strokeLinecap="round" />
            <Path d="M2 4H98" fill="none" stroke={colors.green} strokeWidth={2} strokeLinecap="round" strokeDasharray="96" strokeDashoffset={96 * (1 - scrollProgress)} />
          </Svg>
          <ArrowDown color={colors.muted} size={14} />
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>A rhythm that feels like yours.</Text>
          <Text style={styles.sectionDescription}>Some days need a fresh start. Some just need a small pause.</Text>
          <ScrollView contentContainerStyle={styles.scenarioList} horizontal showsHorizontalScrollIndicator={false}>
            {scenarios.map((scenario) => (
              <View key={scenario.time} style={[styles.scenarioCard, { backgroundColor: scenario.color }]}>
                <Text style={styles.scenarioTime}>{scenario.time}</Text>
                <Text style={styles.scenarioTitle}>{scenario.title}</Text>
                <View style={styles.scenarioDot} />
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.eyebrow}>GROW AT YOUR OWN PACE</Text>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Small steps make a softer path.</Text>
          <Text style={styles.sectionDescription}>No perfect streak required. Just a little space to begin again.</Text>
        </View>

        {journeyCards.map((card, index) => (
          <Animated.View
            key={card.tag}
            testID={`journey-card-${index + 1}`}
            onLayout={(event) => {
              const { y, height } = event.nativeEvent.layout;
              setJourneyCardLayouts((layouts) => {
                if (layouts[index]?.y === y && layouts[index]?.height === height) return layouts;
                const nextLayouts = [...layouts];
                nextLayouts[index] = { y, height };
                return nextLayouts;
              });
            }}
            style={[
              styles.journeyCard,
              { backgroundColor: card.color, zIndex: index + 1 },
              Platform.OS === 'web'
                ? [styles.webStickyCard, { top: 84 + index * 12 }]
                : getNativeJourneyCardStyle(index, journeyCardLayouts, scrollY),
            ]}
          >
            <Text style={styles.journeyTag}>{card.tag}</Text>
            <Text style={styles.journeyTitle}>{card.title}</Text>
            <Text style={styles.journeyBody}>{card.body}</Text>
          </Animated.View>
        ))}

        <View style={styles.section}>
          <Text style={styles.eyebrow}>A PEEK INSIDE</Text>
          <Text accessibilityRole="header" style={styles.sectionTitle}>A little structure. A lot of breathing room.</Text>
          <View style={styles.previewStack}>
            <View style={[styles.previewCard, styles.previewBack]}>
              <Text style={styles.previewKicker}>YOUR ROUTINES</Text>
              <Text style={styles.previewHeading}>Keep what matters close.</Text>
              <View style={styles.previewLine} />
              <View style={[styles.previewLine, styles.previewLineShort]} />
            </View>
            <View style={[styles.previewCard, styles.previewFront]}>
              <Text style={styles.previewKicker}>TODAY, AT YOUR PACE</Text>
              <Text style={styles.previewHeading}>A fresh page, every day.</Text>
              <View style={styles.previewHabit}><View style={styles.previewTick}><Check color={colors.text} size={12} /></View><Text style={styles.previewHabitText}>Take a few slow breaths</Text></View>
              <View style={styles.previewHabit}><View style={styles.previewTick} /><Text style={styles.previewHabitText}>Step outside for a moment</Text></View>
              <View style={styles.breatheButton}><Text style={styles.breatheButtonText}>Breathe in</Text></View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.eyebrow}>A NOTE TO YOURSELF</Text>
          <View style={styles.testimonial}>
            <Text style={styles.quote}>“I stopped waiting for the perfect Monday. A few quiet minutes became something I could actually keep.”</Text>
            <View style={styles.signature}><View style={styles.signatureLine} /><Text style={styles.signatureText}>A little more present</Text></View>
          </View>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>A few things you might be wondering.</Text>
          <View style={styles.faqList}>
            {questions.map((item, index) => {
              const isOpen = openQuestion === index;
              return (
                <Pressable key={item.question} accessibilityRole="button" accessibilityState={{ expanded: isOpen }} onPress={() => setOpenQuestion(isOpen ? null : index)} style={styles.faqItem}>
                  <View style={styles.faqHeader}>
                    <Text style={styles.faqQuestion}>{item.question}</Text>
                    <View style={[styles.faqIcon, isOpen && styles.faqIconOpen]}><ChevronDown color={colors.text} size={17} /></View>
                  </View>
                  {isOpen && <Text style={styles.faqAnswer}>{item.answer}</Text>}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.conversion}>
          <View pointerEvents="none" style={styles.conversionGlow} />
          <View style={styles.conversionMark}><Sprout color={colors.white} size={25} /><View style={styles.conversionDot} /></View>
          <Text accessibilityRole="header" style={styles.conversionTitle}>You can start small.</Text>
          <Text style={styles.conversionText}>Make a little room for yourself today.</Text>
          <Pressable accessibilityRole="button" onPress={onCreateAccount} style={styles.conversionButton}>
            <Text style={styles.conversionButtonText}>Create your account</Text>
            <ArrowRight color={colors.white} size={17} />
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onLogin} style={styles.conversionLogin}>
            <Text style={styles.conversionLoginText}>Already have an account? Log in</Text>
          </Pressable>
        </View>
        <Text style={styles.footer}>Bloom · Grow gently, one day at a time.</Text>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

function getNativeJourneyCardStyle(
  cardIndex: number,
  layouts: { y: number; height: number }[],
  scrollY: Animated.Value,
) {
  const cardLayout = layouts[cardIndex];
  const lastCardLayout = layouts[journeyCards.length - 1];
  if (!cardLayout || !lastCardLayout) return undefined;

  const stickyTop = 24;
  const startsAt = cardLayout.y - stickyTop;
  // Release the deck when the final card first reaches the top edge.
  const endsAt = lastCardLayout.y - stickyTop;
  if (endsAt <= startsAt) return undefined;

  return {
    elevation: cardIndex + 1,
    transform: [{
      translateY: scrollY.interpolate({
        inputRange: [startsAt, endsAt],
        outputRange: [0, endsAt - startsAt],
        extrapolate: 'clamp',
      }),
    }],
  };
}
