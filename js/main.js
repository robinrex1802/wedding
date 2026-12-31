(function ($) {
    "use strict";

    // Navbar on scrolling
    $(window).scroll(function () {
        if ($(this).scrollTop() > 200) {
            $('.navbar').fadeIn('slow').css('display', 'flex');
        } else {
            $('.navbar').fadeOut('slow').css('display', 'none');
        }
    });


    // Smooth scrolling on the navbar links
    $(".navbar-nav a").on('click', function (event) {
        if (this.hash !== "") {
            event.preventDefault();
            
            $('html, body').animate({
                scrollTop: $(this.hash).offset().top - 45
            }, 1500, 'easeInOutExpo');
            
            if ($(this).parents('.navbar-nav').length) {
                $('.navbar-nav .active').removeClass('active');
                $(this).closest('a').addClass('active');
            }

            if ($('#navbarCollapse').hasClass('show')) {
                $('.navbar-collapse').collapse('hide');
            }
        }
    });


    // Modal Video
    $(document).ready(function () {
        var $videoSrc;
        var video = document.getElementById("video");
        var videoStage = document.getElementById("videoStage");
        var playBtn = document.getElementById("videoPlayBtn");
        var muteBtn = document.getElementById("videoMuteBtn");
        var fullBtn = document.getElementById("videoFullBtn");
        var seekBar = document.getElementById("videoSeek");
        var timeLabel = document.getElementById("videoTime");

        function formatTime(seconds) {
            if (!isFinite(seconds) || seconds < 0) {
                return "0:00";
            }
            var mins = Math.floor(seconds / 60);
            var secs = Math.floor(seconds % 60);
            return mins + ":" + (secs < 10 ? "0" : "") + secs;
        }

        function syncPlayIcon() {
            if (!playBtn || !video) return;
            playBtn.innerHTML = video.paused
                ? '<i class="fa fa-play"></i>'
                : '<i class="fa fa-pause"></i>';
        }

        function syncMuteIcon() {
            if (!muteBtn || !video) return;
            muteBtn.innerHTML = video.muted
                ? '<i class="fa fa-volume-mute"></i>'
                : '<i class="fa fa-volume-up"></i>';
        }

        function togglePlay() {
            if (!video) return;
            if (video.paused) {
                var p = video.play();
                if (p !== undefined) {
                    p.catch(function () {});
                }
            } else {
                video.pause();
            }
        }

        if (video) {
            video.addEventListener("click", togglePlay);
            video.addEventListener("play", syncPlayIcon);
            video.addEventListener("pause", syncPlayIcon);
            video.addEventListener("ended", syncPlayIcon);
            video.addEventListener("volumechange", syncMuteIcon);
            video.addEventListener("loadedmetadata", function () {
                if (timeLabel) {
                    timeLabel.textContent = formatTime(0) + " / " + formatTime(video.duration);
                }
            });
            video.addEventListener("timeupdate", function () {
                if (seekBar && video.duration) {
                    seekBar.value = (video.currentTime / video.duration) * 100;
                }
                if (timeLabel) {
                    timeLabel.textContent = formatTime(video.currentTime) + " / " + formatTime(video.duration);
                }
            });
        }

        if (playBtn) {
            playBtn.addEventListener("click", togglePlay);
        }

        if (seekBar && video) {
            seekBar.addEventListener("input", function () {
                if (video.duration) {
                    video.currentTime = (parseFloat(seekBar.value) / 100) * video.duration;
                }
            });
        }

        if (muteBtn && video) {
            muteBtn.addEventListener("click", function () {
                video.muted = !video.muted;
                syncMuteIcon();
            });
        }

        function syncFullIcon() {
            if (!fullBtn) return;
            var isFull = document.fullscreenElement === videoStage;
            fullBtn.innerHTML = isFull
                ? '<i class="fa fa-compress"></i>'
                : '<i class="fa fa-expand"></i>';
        }

        if (fullBtn && videoStage) {
            fullBtn.addEventListener("click", function () {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                } else if (videoStage.requestFullscreen) {
                    videoStage.requestFullscreen();
                }
            });
            document.addEventListener("fullscreenchange", syncFullIcon);
        }

        $('.btn-play').click(function () {
            $videoSrc = $(this).data("src");
        });

        $('#videoModal').on('show.bs.modal', function (e) {
            $('#header-carousel').carousel('pause');
            var src = $(e.relatedTarget).data("src") || $videoSrc || "img/jas/jas%20video.mp4";
            if (video && src) {
                video.src = src;
                video.load();
            }
        });

        $('#videoModal').on('shown.bs.modal', function (e) {
            var src = $(e.relatedTarget).data("src") || $videoSrc || "img/jas/jas%20video.mp4";
            if (video && src) {
                if (!video.getAttribute("src")) {
                    video.src = src;
                    video.load();
                }
                var playPromise = video.play();
                if (playPromise !== undefined) {
                    playPromise.then(syncPlayIcon).catch(function () {
                        syncPlayIcon();
                    });
                }
                syncPlayIcon();
                syncMuteIcon();
                syncFullIcon();
            }
        });

        $('#videoModal').on('hide.bs.modal', function () {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            }
            if (video) {
                video.pause();
                video.currentTime = 0;
                video.removeAttribute("src");
                video.load();
            }
            if (seekBar) seekBar.value = 0;
            if (timeLabel) timeLabel.textContent = "0:00 / 0:00";
            syncPlayIcon();
            syncFullIcon();
        });

        $('#videoModal').on('hidden.bs.modal', function () {
            $('#header-carousel').carousel('cycle');
        });
    });


    // Background Audio Autoplay, Welcome Cover & Toggle
    $(document).ready(function () {
        var bgAudio = document.getElementById("bgAudio");
        var musicToggle = document.getElementById("musicToggle");
        var inviteOverlay = document.getElementById("inviteOverlay");
        var openInviteBtn = document.getElementById("openInviteBtn");
        var userPausedAudio = false;
        var wasPlayingBeforeVideo = false;
        var inviteOpened = !inviteOverlay;

        function syncMusicButton() {
            if (!musicToggle || !bgAudio) return;
            if (!bgAudio.paused) {
                musicToggle.classList.add("is-playing");
                musicToggle.innerHTML = '<i class="fa fa-volume-up"></i>';
                musicToggle.setAttribute("aria-label", "Pause background music");
            } else {
                musicToggle.classList.remove("is-playing");
                musicToggle.innerHTML = '<i class="fa fa-volume-mute"></i>';
                musicToggle.setAttribute("aria-label", "Play background music");
            }
        }

        function tryPlayBgAudio() {
            if (!bgAudio || userPausedAudio || $('#videoModal').hasClass('show')) return;
            bgAudio.muted = false;
            bgAudio.volume = 1;
            var playPromise = bgAudio.play();
            if (playPromise !== undefined) {
                playPromise.then(function () {
                    if ($('#videoModal').hasClass('show')) {
                        wasPlayingBeforeVideo = true;
                        bgAudio.pause();
                    }
                    syncMusicButton();
                    removeGestureUnlock();
                }).catch(function () {
                    syncMusicButton();
                });
            }
        }

        function onFirstGesture(e) {
            if (!inviteOpened) {
                return;
            }
            if (musicToggle && musicToggle.contains(e.target)) {
                return;
            }
            if ($('#videoModal').hasClass('show')) {
                return;
            }
            tryPlayBgAudio();
        }

        function removeGestureUnlock() {
            document.removeEventListener("pointerdown", onFirstGesture);
            document.removeEventListener("keydown", onFirstGesture);
            document.removeEventListener("touchstart", onFirstGesture);
            document.removeEventListener("touchend", onFirstGesture);
            document.removeEventListener("click", onFirstGesture);
        }

        function openInvitation() {
            if (inviteOpened) return;
            inviteOpened = true;
            userPausedAudio = false;
            tryPlayBgAudio();

            if (inviteOverlay) {
                inviteOverlay.classList.add("is-opened");
                setTimeout(function () {
                    inviteOverlay.style.display = "none";
                }, 650);
            }
            document.body.classList.remove("invite-locked");

            if (typeof AOS !== "undefined") {
                AOS.refresh();
            }
        }

        if (openInviteBtn) {
            openInviteBtn.addEventListener("click", openInvitation);
        }

        if (bgAudio) {
            bgAudio.addEventListener("play", syncMusicButton);
            bgAudio.addEventListener("pause", syncMusicButton);
            document.addEventListener("pointerdown", onFirstGesture);
            document.addEventListener("keydown", onFirstGesture);
            document.addEventListener("touchstart", onFirstGesture);
            document.addEventListener("touchend", onFirstGesture);
            document.addEventListener("click", onFirstGesture);
            if (inviteOpened) {
                tryPlayBgAudio();
            }
        }

        if (musicToggle && bgAudio) {
            musicToggle.addEventListener("click", function () {
                if (bgAudio.paused) {
                    userPausedAudio = false;
                    tryPlayBgAudio();
                } else {
                    userPausedAudio = true;
                    bgAudio.pause();
                    syncMusicButton();
                }
            });
        }

        $('#videoModal').on('show.bs.modal', function () {
            if (bgAudio && !bgAudio.paused) {
                wasPlayingBeforeVideo = true;
                bgAudio.pause();
            } else {
                wasPlayingBeforeVideo = false;
            }
        });

        $('#videoModal').on('hidden.bs.modal', function () {
            if (wasPlayingBeforeVideo && !userPausedAudio) {
                tryPlayBgAudio();
            }
            wasPlayingBeforeVideo = false;
        });
    });


    // Scroll to Bottom
    $(window).scroll(function () {
        if ($(this).scrollTop() > 100) {
            $('.scroll-to-bottom').fadeOut('slow');
        } else {
            $('.scroll-to-bottom').fadeIn('slow');
        }
    });

    $('.scroll-to-bottom').on('click', function (event) {
        if (this.hash && $(this.hash).length) {
            event.preventDefault();
            $('html, body').animate({
                scrollTop: $(this.hash).offset().top - 45
            }, 1200, 'easeInOutExpo');
        }
    });


    // Portfolio isotope and filter
    var portfolioIsotope = $('.portfolio-container').isotope({
        itemSelector: '.portfolio-item',
        layoutMode: 'fitRows'
    });
    $('#portfolio-flters li').on('click', function () {
        $("#portfolio-flters li").removeClass('active');
        $(this).addClass('active');

        portfolioIsotope.isotope({filter: $(this).data('filter')});
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 200) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Gallery carousel
    $(".gallery-carousel").owlCarousel({
        autoplay: false,
        smartSpeed: 1500,
        dots: false,
        loop: true,
        nav : true,
        navText : [
            '<i class="fa fa-angle-left" aria-hidden="true"></i>',
            '<i class="fa fa-angle-right" aria-hidden="true"></i>'
        ],
        responsive: {
            0:{
                items:1
            },
            576:{
                items:2
            },
            768:{
                items:3
            },
            992:{
                items:4
            },
            1200:{
                items:5
            }
        }
    });

    // Wedding Countdown (Thursday, 28th January 2027, 3:15 PM IST)
    (function () {
        var container = document.getElementById("weddingCountdown");
        var daysEl = document.getElementById("cdDays");
        var hoursEl = document.getElementById("cdHours");
        var minsEl = document.getElementById("cdMinutes");
        var secsEl = document.getElementById("cdSeconds");
        if (!container || !daysEl || !hoursEl || !minsEl || !secsEl) return;

        var targetDate = new Date("2027-01-28T15:15:00+05:30").getTime();

        function pad(n) {
            return n < 10 ? "0" + n : String(n);
        }

        function updateCountdown() {
            var diff = targetDate - Date.now();
            if (diff <= 0) {
                container.innerHTML = '<div class="countdown-celebrate">Celebrating Today &mdash; Clinton &amp; Sheeba Jasmeen!</div>';
                return false;
            }
            var days = Math.floor(diff / (1000 * 60 * 60 * 24));
            var hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            var mins = Math.floor((diff / (1000 * 60)) % 60);
            var secs = Math.floor((diff / 1000) % 60);

            daysEl.textContent = String(days);
            hoursEl.textContent = pad(hours);
            minsEl.textContent = pad(mins);
            secsEl.textContent = pad(secs);
            return true;
        }

        if (updateCountdown()) {
            var timer = setInterval(function () {
                if (!updateCountdown()) {
                    clearInterval(timer);
                }
            }, 1000);
        }
    })();

    // Initialize AOS (Animate On Scroll)
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 900,
            easing: 'ease-out-cubic',
            once: true,
            offset: 80
        });
    }
    
})(jQuery);

