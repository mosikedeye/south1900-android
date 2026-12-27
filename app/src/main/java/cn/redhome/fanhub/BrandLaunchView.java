package cn.redhome.fanhub;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Typeface;
import android.view.View;
import android.view.animation.DecelerateInterpolator;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

/* JADX INFO: loaded from: classes.dex */
final class BrandLaunchView extends FrameLayout {
    static final int EXIT_MS = 160;
    static final int MAX_VISIBLE_MS = 1400;
    static final int MIN_VISIBLE_MS = 440;
    private final ImageView crest;
    final boolean motionEnabled;
    private final Paint paint;
    private final View rule;
    private final Path shape;
    private final TextView subtitle;
    private final TextView title;
    static final int BACKGROUND = Color.rgb(141, 10, 40);
    static final int PAPER = Color.rgb(255, 250, 245);

    BrandLaunchView(Context context) {
        super(context);
        this.paint = new Paint(1);
        this.shape = new Path();
        this.motionEnabled = ValueAnimator.areAnimatorsEnabled();
        setWillNotDraw(false);
        setBackgroundColor(BACKGROUND);
        setClickable(true);
        setContentDescription("南看台，正在打开");
        setImportantForAccessibility(1);
        LinearLayout linearLayout = new LinearLayout(context);
        linearLayout.setOrientation(1);
        linearLayout.setGravity(17);
        linearLayout.setImportantForAccessibility(4);
        this.crest = new ImageView(context);
        this.crest.setImageResource(context.getResources().getIdentifier("splash_crest", "drawable", context.getPackageName()));
        this.crest.setScaleType(ImageView.ScaleType.FIT_CENTER);
        LinearLayout.LayoutParams layoutParams = new LinearLayout.LayoutParams(dp(108.0f), dp(108.0f));
        layoutParams.bottomMargin = dp(24.0f);
        linearLayout.addView(this.crest, layoutParams);
        this.title = new TextView(context);
        this.title.setText("南看台");
        this.title.setTextColor(PAPER);
        this.title.setTextSize(33.0f);
        this.title.setTypeface(Typeface.DEFAULT, 1);
        this.title.setGravity(17);
        linearLayout.addView(this.title, new LinearLayout.LayoutParams(-2, -2));
        this.subtitle = new TextView(context);
        this.subtitle.setText("SOUTH 1900");
        this.subtitle.setTextColor(PAPER);
        this.subtitle.setTextSize(13.0f);
        this.subtitle.setLetterSpacing(0.22f);
        this.subtitle.setTypeface(Typeface.DEFAULT, 1);
        this.subtitle.setGravity(17);
        LinearLayout.LayoutParams layoutParams2 = new LinearLayout.LayoutParams(-2, -2);
        layoutParams2.topMargin = dp(5.0f);
        linearLayout.addView(this.subtitle, layoutParams2);
        this.rule = new View(context);
        this.rule.setBackgroundColor(PAPER);
        LinearLayout.LayoutParams layoutParams3 = new LinearLayout.LayoutParams(dp(46.0f), dp(3.0f));
        layoutParams3.topMargin = dp(24.0f);
        linearLayout.addView(this.rule, layoutParams3);
        addView(linearLayout, new FrameLayout.LayoutParams(-1, -2, 17));
        if (this.motionEnabled) {
            this.crest.setAlpha(0.0f);
            this.crest.setScaleX(0.88f);
            this.crest.setScaleY(0.88f);
            this.title.setAlpha(0.0f);
            this.title.setTranslationY(dp(10.0f));
            this.subtitle.setAlpha(0.0f);
            this.subtitle.setTranslationY(dp(8.0f));
            this.rule.setAlpha(0.0f);
            this.rule.setScaleX(0.15f);
        }
    }

    private int dp(float f) {
        return Math.round(f * getResources().getDisplayMetrics().density);
    }

    void play() {
        if (this.motionEnabled) {
            postOnAnimation(new Runnable() { // from class: cn.redhome.fanhub.BrandLaunchView$$ExternalSyntheticLambda0
                @Override // java.lang.Runnable
                public final void run() {
                    this.f$0.m0lambda$0$cnredhomefanhubBrandLaunchView();
                }
            });
        }
    }

    /* JADX INFO: renamed from: lambda$0$cn-redhome-fanhub-BrandLaunchView, reason: not valid java name */
    /* synthetic */ void m0lambda$0$cnredhomefanhubBrandLaunchView() {
        if (isAttachedToWindow()) {
            DecelerateInterpolator decelerateInterpolator = new DecelerateInterpolator(1.6f);
            this.crest.animate().alpha(1.0f).scaleX(1.0f).scaleY(1.0f).setDuration(250L).setInterpolator(decelerateInterpolator).start();
            this.title.animate().alpha(1.0f).translationY(0.0f).setStartDelay(75L).setDuration(250L).setInterpolator(decelerateInterpolator).start();
            this.subtitle.animate().alpha(1.0f).translationY(0.0f).setStartDelay(125L).setDuration(240L).setInterpolator(decelerateInterpolator).start();
            this.rule.animate().alpha(1.0f).scaleX(1.0f).setStartDelay(175L).setDuration(200L).setInterpolator(decelerateInterpolator).start();
        }
    }

    @Override // android.view.View
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        float width = getWidth();
        float height = getHeight();
        this.paint.setColor(Color.rgb(164, 15, 48));
        this.shape.reset();
        this.shape.moveTo(0.0f, 0.0f);
        this.shape.lineTo(0.59f * width, 0.0f);
        this.shape.lineTo(0.0f, 0.31f * height);
        this.shape.close();
        canvas.drawPath(this.shape, this.paint);
        this.paint.setColor(Color.rgb(122, 7, 34));
        this.shape.reset();
        this.shape.moveTo(width, height);
        this.shape.lineTo(0.41f * width, height);
        this.shape.lineTo(width, 0.69f * height);
        this.shape.close();
        canvas.drawPath(this.shape, this.paint);
        this.paint.setColor(Color.rgb(182, 23, 56));
        this.shape.reset();
        this.shape.moveTo(0.0f, 0.0f);
        this.shape.lineTo(width * 0.16f, 0.0f);
        this.shape.lineTo(0.0f, height * 0.093f);
        this.shape.close();
        canvas.drawPath(this.shape, this.paint);
    }

    @Override // android.view.ViewGroup, android.view.View
    protected void onDetachedFromWindow() {
        this.crest.animate().cancel();
        this.title.animate().cancel();
        this.subtitle.animate().cancel();
        this.rule.animate().cancel();
        super.onDetachedFromWindow();
    }
}
