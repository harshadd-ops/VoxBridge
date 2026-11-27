package com.demo.opencv.textEntry;
import android.content.Context;
import android.text.TextUtils;

import com.demo.opencv.R;
import com.demo.opencv.personal.PersonalLexicon;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class QuickChatManager {

    com.demo.opencv.other.AudioManager audioManager = new com.demo.opencv.other.AudioManager();
    public QuickChatData quickChatData = new QuickChatData();
    Context mContext;
    int mode = 0; // 0 = home page, 1-5 = the 5 different categories
    int MAX_MODES = 5;
    static final int MY_PHRASES_MODE = 6; // the sentences this patient speaks most, learned from the typing modes
    static final int DYNAMIC_BOARD_MODE = 7; // synced SLP therapy board or rear-camera scene tiles (supports 8+ tiles via paging)
    private static final int PAGED_ITEMS_PER_PAGE = 4; // slots 1..4 = phrases, slot 5 = Next page when > 5 tiles

    private PersonalLexicon personalLexicon; // null without a context
    private String[] myPhrases = new String[0]; // fixed while the page is open so entries do not move under the user's gaze
    private String[] dynamicBoardPhrases = new String[0];
    private String dynamicBoardTitle = "";
    private int dynamicBoardPage = 0;
    private String language = "English";
    private HinglishDetector hinglishDetector = HinglishDetector.get(null);
    private UtteranceSyncListener utteranceSyncListener;

    public interface UtteranceSyncListener {
        void onPhraseSpoken(String phrase, String language);
    }

    public void setUtteranceSyncListener(UtteranceSyncListener listener) {
        this.utteranceSyncListener = listener;
    }

    /**
     * Applies a custom SLP therapy board or rear-camera scene tile set into its own dedicated
     * {@link #DYNAMIC_BOARD_MODE} without overwriting "My phrases" ({@code modeStrings[0]})
     * and without polluting {@link PersonalLexicon} with unspoken phrases.
     * Supports 8+ tiles from the Chrome SLP Therapy Board via clean eye-gaze paging.
     */
    public synchronized void applyDynamicTiles(String boardTitle, List<String> phrases) {
        if (phrases == null || phrases.isEmpty()) return;
        List<String> cleaned = new ArrayList<>();
        for (String p : phrases) {
            if (p != null && !p.trim().isEmpty()) {
                cleaned.add(p.trim());
            }
        }
        if (cleaned.isEmpty()) return;
        this.dynamicBoardPhrases = cleaned.toArray(new String[0]);
        this.dynamicBoardTitle = boardTitle != null ? boardTitle.trim() : "";
        this.dynamicBoardPage = 0;
        this.mode = DYNAMIC_BOARD_MODE;
        updateDisplays();
    }

    public synchronized boolean hasDynamicBoard() {
        return dynamicBoardPhrases.length > 0;
    }

    public synchronized String getDynamicBoardTitle() {
        return dynamicBoardTitle;
    }

    public synchronized String[] getDynamicBoardPhrases() {
        return dynamicBoardPhrases.clone();
    }

    public synchronized void openDynamicBoard() {
        if (dynamicBoardPhrases.length == 0) return;
        this.dynamicBoardPage = 0;
        this.mode = DYNAMIC_BOARD_MODE;
        updateDisplays();
    }

    String[] modeStrings = {
            String.valueOf(R.string.QuickChat_MyPhrases),
            String.valueOf(R.string.QuickChat_Category1),
            String.valueOf(R.string.QuickChat_Category2),
            String.valueOf(R.string.QuickChat_Category3),
            String.valueOf(R.string.QuickChat_Category4),
            String.valueOf(R.string.QuickChat_Category5)
    }; // the title of each category

    public void setPersonalLexicon(PersonalLexicon personalLexicon) {
        this.personalLexicon = personalLexicon;
    }

    public void initialize(Context mContext) {
        this.mContext = mContext;
        if (mContext != null) {
            personalLexicon = PersonalLexicon.get(mContext);
            hinglishDetector = HinglishDetector.get(mContext);
        }
        audioManager.initialize(mContext);
        if (quickChatData == null) {
            quickChatData = new QuickChatData();
        }
        updateDisplays();
    }

    private boolean isDynamicBoardPaged() {
        return dynamicBoardPhrases.length > MAX_MODES;
    }

    private int dynamicBoardPageCount() {
        if (!isDynamicBoardPaged()) return 1;
        return (dynamicBoardPhrases.length + PAGED_ITEMS_PER_PAGE - 1) / PAGED_ITEMS_PER_PAGE;
    }

    public void manageUserInput(int input, boolean isGazeType) {
        // left gaze = 3, right gaze = 5, up gaze = 0, down gaze = -1, closed = 4, left-up gaze = 1, right-up gaze = 2
        int selection = input;
        if (isGazeType) { // if is gaze type, then process it (is false for touchscreen)
            final int[] keyboardInputMat = {-1, 3, 5, 0, -1, 4, 1, 2}; // convert gaze type into keyboard input
            if (input < 0 || input >= keyboardInputMat.length) return;
            selection = keyboardInputMat[input];
        }

        // up gaze = 0, left gaze = 1, right gaze = 2, closed = 3, left-up gaze = 4, right-up gaze = 5
        if (selection != -1) {
            if (selection == 0) { // back button
                if (mode != 0) {
                    mode = 0; // back to main page from categories, My Phrases, or Dynamic Board
                } else {
                    openMyPhrases();
                }
            } else if (selection >= 1 && selection <= MAX_MODES) { // only valid 1..5
                if (mode == 0) {
                    mode = selection; // go to the category
                } else if (mode == DYNAMIC_BOARD_MODE && isDynamicBoardPaged() && selection == MAX_MODES) {
                    int pageCount = dynamicBoardPageCount();
                    dynamicBoardPage = (dynamicBoardPage + 1) % pageCount;
                } else {
                    speakText(selection); // speak the text
                }
            }
        }
        updateDisplays();
    }

    public void updateDisplays() {
        if (quickChatData == null) {
            quickChatData = new QuickChatData();
        }
        if (mode == 0) { // main page
            quickChatData.texts = modeStrings;
        } else if (mode >= 1 && mode <= MAX_MODES) { // category page
            String[] newText = new String[6];
            newText[0] = String.valueOf(R.string.QuickChat_BackButton);
            System.arraycopy(quickChatStrings[mode - 1], 0, newText, 1, MAX_MODES);
            quickChatData.texts = newText;
        } else if (mode == MY_PHRASES_MODE) {
            String[] newText = {String.valueOf(R.string.QuickChat_BackButton), "", "", "", "", ""};
            int len = Math.min(MAX_MODES, myPhrases.length);
            System.arraycopy(myPhrases, 0, newText, 1, len);
            if (myPhrases.length == 0) newText[1] = String.valueOf(R.string.QuickChat_MyPhrasesEmpty);
            quickChatData.texts = newText;
        } else if (mode == DYNAMIC_BOARD_MODE) {
            String[] newText = {String.valueOf(R.string.QuickChat_BackButton), "", "", "", "", ""};
            if (!isDynamicBoardPaged()) {
                int len = Math.min(MAX_MODES, dynamicBoardPhrases.length);
                System.arraycopy(dynamicBoardPhrases, 0, newText, 1, len);
            } else {
                int pageCount = dynamicBoardPageCount();
                if (dynamicBoardPage >= pageCount) dynamicBoardPage = 0;
                int start = dynamicBoardPage * PAGED_ITEMS_PER_PAGE;
                for (int i = 0; i < PAGED_ITEMS_PER_PAGE; i++) {
                    int idx = start + i;
                    if (idx < dynamicBoardPhrases.length) {
                        newText[i + 1] = dynamicBoardPhrases[idx];
                    }
                }
                int nextPageDisplay = ((dynamicBoardPage + 1) % pageCount) + 1;
                newText[5] = "More (" + nextPageDisplay + "/" + pageCount + ")";
            }
            quickChatData.texts = newText;
        }
    }

    private void openMyPhrases() {
        List<String> phrases = personalLexicon != null ? personalLexicon.phrases(MAX_MODES) : Collections.emptyList();
        myPhrases = phrases.toArray(new String[0]);
        mode = MY_PHRASES_MODE;
    }

    public void setLanguage(String language) {
        if (language != null) this.language = language;
    }

    // The voice follows the phrase itself, so a learned Hinglish phrase is spoken in Hindi even with Language = English.
    private void speak(String phrase) {
        if (audioManager == null) return;
        String voice = hinglishDetector.resolveText(language, phrase, HinglishDetector.lastSpoken(mContext));
        audioManager.speakText(phrase, voice);
        HinglishDetector.rememberSpoken(mContext, voice);
        if (utteranceSyncListener != null && phrase != null && !phrase.trim().isEmpty()) {
            utteranceSyncListener.onPhraseSpoken(phrase, voice);
        }
    }

    public void speakText(int number) {
        if (mode == MY_PHRASES_MODE) {
            if (number < 1 || number > myPhrases.length) return;
            String phrase = myPhrases[number - 1];
            speak(phrase);
            if (personalLexicon != null) personalLexicon.recordPhrase(phrase); // keeps the sentences still in use on this page
            return;
        }
        if (mode == DYNAMIC_BOARD_MODE) {
            int idx;
            if (!isDynamicBoardPaged()) {
                if (number < 1 || number > dynamicBoardPhrases.length) return;
                idx = number - 1;
            } else {
                if (number < 1 || number > PAGED_ITEMS_PER_PAGE) return;
                idx = dynamicBoardPage * PAGED_ITEMS_PER_PAGE + (number - 1);
                if (idx >= dynamicBoardPhrases.length) return;
            }
            String phrase = dynamicBoardPhrases[idx];
            speak(phrase);
            // Only record in PersonalLexicon when the patient actually speaks the phrase
            if (personalLexicon != null && phrase != null && !phrase.trim().isEmpty()) {
                personalLexicon.recordPhrase(phrase);
            }
            return;
        }
        if (mode < 1 || mode > quickChatStrings.length) return;
        if (number < 1 || number > quickChatStrings[mode - 1].length) return;
        String data = quickChatStrings[mode - 1][number - 1];
        if (data != null && TextUtils.isDigitsOnly(data) && mContext != null) { // an id
            try {
                data = mContext.getResources().getString(Integer.parseInt(data));
            } catch (Exception e) {
                // keep data as is
            }
        }
        if (data != null && !data.isEmpty()) {
            speak(data);
        }
    }

    public int getMode() {
        return mode;
    }

    public void setMode(int mode) {
        if ((mode >= 0 && mode <= MAX_MODES) || mode == MY_PHRASES_MODE || mode == DYNAMIC_BOARD_MODE) {
            this.mode = mode;
            updateDisplays();
        }
    }

    public void onDestroy() {
        if (audioManager != null) {
            audioManager.destroy();
        }
    }

    String[][] quickChatStrings = { // the content stored in the categories (two-dimensional: 5x5)
            {
                    String.valueOf(R.string.QuickChat_Category1_1),
                    String.valueOf(R.string.QuickChat_Category1_2),
                    String.valueOf(R.string.QuickChat_Category1_3),
                    String.valueOf(R.string.QuickChat_Category1_4),
                    String.valueOf(R.string.QuickChat_Category1_5)
            },
            {
                    String.valueOf(R.string.QuickChat_Category2_1),
                    String.valueOf(R.string.QuickChat_Category2_2),
                    String.valueOf(R.string.QuickChat_Category2_3),
                    String.valueOf(R.string.QuickChat_Category2_4),
                    String.valueOf(R.string.QuickChat_Category2_5)
            },
            {
                    String.valueOf(R.string.QuickChat_Category3_1),
                    String.valueOf(R.string.QuickChat_Category3_2),
                    String.valueOf(R.string.QuickChat_Category3_3),
                    String.valueOf(R.string.QuickChat_Category3_4),
                    String.valueOf(R.string.QuickChat_Category3_5)
            },
            {
                    String.valueOf(R.string.QuickChat_Category4_1),
                    String.valueOf(R.string.QuickChat_Category4_2),
                    String.valueOf(R.string.QuickChat_Category4_3),
                    String.valueOf(R.string.QuickChat_Category4_4),
                    String.valueOf(R.string.QuickChat_Category4_5)
            },
            {
                    String.valueOf(R.string.QuickChat_Category5_1),
                    String.valueOf(R.string.QuickChat_Category5_2),
                    String.valueOf(R.string.QuickChat_Category5_3),
                    String.valueOf(R.string.QuickChat_Category5_4),
                    String.valueOf(R.string.QuickChat_Category5_5)
            }
    };
}
