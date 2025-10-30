import { NavigatorScreenParams } from '@react-navigation/native';

// Tab Navigator Params
export type TabParamList = {
  Home: undefined;
  Explore: undefined;
  Swap: undefined;
  Market: undefined;
  Account: undefined;
};

// Root Stack Navigator Params
export type RootStackParamList = {
  Hero: undefined;
  Login: undefined;
  SignUp: undefined;
  KYCOnboarding: undefined;
  MainTabs: NavigatorScreenParams<TabParamList>;
  Account: undefined;
  CreatorProfile: {
    creatorId: string;
    creatorHandle?: string;
  };
  PostDetail: {
    postId: string;
  };
  Stories: {
    storyId?: string;
  };
};

// Navigation prop types for screens
export type NavigationProps<T extends keyof RootStackParamList> = {
  navigation: {
    navigate: (screen: T, params?: RootStackParamList[T]) => void;
    goBack: () => void;
    push: (screen: T, params?: RootStackParamList[T]) => void;
    pop: () => void;
    reset: (state: any) => void;
  };
  route: {
    params: RootStackParamList[T];
  };
}; 