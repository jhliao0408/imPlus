(function () {

    var MRT_LRT_API_URL = 'https://mrt-lrt-kao.jhliao0408.workers.dev/';

    function buildTrainApiUrl(system, station) {
        var url = new URL(MRT_LRT_API_URL);
        if (system) url.searchParams.set('system', system);
        if (station) url.searchParams.set('station', station);
        return url.toString();
    }

    var HEADER_BG_IMAGES = [
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=2000&q=80",
        "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=2000&q=80",
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=2000&q=80",
        "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=2000&q=80",
        "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=2000&q=80",
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=2000&q=80",
        "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2000&q=80",
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=2000&q=80",
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=2000&q=80",
        "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=2000&q=80"
    ];
    var MONTH_META = {
        "115/09": { name: "115 年 09 月", days: 30, startWeekDay: 2 },
        "115/10": { name: "115 年 10 月", days: 31, startWeekDay: 4 },
        "115/11": { name: "115 年 11 月", days: 30, startWeekDay: 0 },
        "115/12": { name: "115 年 12 月", days: 31, startWeekDay: 2 },
        "116/01": { name: "116 年 01 月", days: 31, startWeekDay: 5 },
        "116/02": { name: "116 年 02 月", days: 28, startWeekDay: 1 },
        "116/03": { name: "116 年 03 月", days: 31, startWeekDay: 1 }
    };

    var PARTIAL_VERSION = '202612310900';
    var CURRENT_WEATHER_API_URL = 'https://weather-now.jhliao0408.workers.dev/';

    function withVersion(path) {
        return path + '?v=' + PARTIAL_VERSION;
    }

    function getChineseWeekDay(dateKey) {
        var parts = dateKey.split('/');
        var date = new Date(Number(parts[0]) + 1911, Number(parts[1]) - 1, Number(parts[2]));
        return ['日', '一', '二', '三', '四', '五', '六'][date.getDay()];
    }

    function cleanPrefixedName(value) {
        return String(value || '').trim().replace(/^\d+/, '').trim();
    }

    function maskTeacherName(value) {
        var cleanName = cleanPrefixedName(value);
        if (!cleanName) {
            return '';
        }

        var chars = Array.from(cleanName);
        if (chars.length === 1) {
            return '○';
        }
        if (chars.length === 2) {
            chars[1] = '○';
            return chars.join('');
        }

        var middleIndex = Math.floor(chars.length / 2);
        chars[middleIndex] = '○';
        return chars.join('');
    }

    function selectInitialMonth(todayMonthKey) {
        var targetRadio = document.querySelector('input[name="month-group"][value="' + todayMonthKey + '"]');
        if (targetRadio) {
            targetRadio.checked = true;
            return todayMonthKey;
        }
        var checkedRadio = document.querySelector('input[name="month-group"]:checked');
        return checkedRadio ? checkedRadio.value : '115/10';
    }

    function initHeaderNavigation() {
        var desktopNav = document.getElementById('desktop-nav-menu');
        var mobileContainer = document.getElementById('mobile-menu-container');
        if (desktopNav && mobileContainer) {
            var html = '<div class="relative group py-2">' +
                '<a href="index.html" class="flex items-center gap-2 text-slate-800 hover:text-emerald-600 font-extrabold text-base sm:text-lg md:text-xl transition-colors focus:outline-none">' +
                '<i class="fa-solid fa-house text-emerald-600 transition-colors"></i>' +
                '<span>回首頁</span>' +
                '</a>' +
                '</div>';

            desktopNav.querySelectorAll('.group').forEach(function (group) {
                var btn = group.querySelector('button');
                var dropdown = group.querySelector('.group-hover\\:block, [class*="group-hover:block"]');
                if (!btn || !dropdown) {
                    return;
                }

                var icon = btn.querySelector('i:first-child');
                var title = btn.querySelector('span');
                var iconClass = icon ? icon.className.replace('text-slate-800', 'text-emerald-600') : 'fa-solid fa-folder text-emerald-600';
                var titleText = title ? title.textContent.trim() : '';

                html +=
                    '<div class="border-b border-slate-300/30 pb-2.5 sm:pb-3 last:border-b-0">' +
                    '<div class="flex items-center gap-1.5 sm:gap-2 text-slate-800 font-bold text-sm sm:text-base mb-1.5 sm:mb-2">' +
                    '<i class="' + iconClass + '"></i>' +
                    '<span>' + titleText + '</span>' +
                    '</div>' +
                    '<div class="pl-4 sm:pl-6 flex flex-col gap-1.5 sm:gap-2">';

                Array.from(dropdown.children).forEach(function (child) {
                    if (child.tagName === 'A') {
                        var href = child.getAttribute('href') || '#';
                        var target = child.getAttribute('target') ? 'target="' + child.getAttribute('target') + '"' : '';
                        var i = child.querySelector('i');
                        var span = child.querySelector('span');
                        var iClass = i ? i.className : 'fa-solid fa-angle-right text-emerald-600';
                        var text = span ? span.textContent.trim() : child.textContent.trim();

                        html +=
                            '<a ' + target + ' href="' + href + '" class="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-slate-700 hover:text-emerald-600 font-semibold py-1 sm:py-1.5 transition-colors">' +
                            '<i class="' + iClass + '"></i>' +
                            '<span>' + text + '</span>' +
                            '</a>';
                    } else if (child.tagName === 'SPAN') {
                        var i2 = child.querySelector('i');
                        var span2 = child.querySelector('span');
                        var iClass2 = i2 ? i2.className : 'fa-solid fa-angle-right text-slate-400';
                        var text2 = span2 ? span2.textContent.trim() : child.textContent.trim();

                        html +=
                            '<span class="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-slate-500 font-semibold py-1 sm:py-1.5 cursor-not-allowed">' +
                            '<i class="' + iClass2 + '"></i>' +
                            '<span>' + text2 + '</span>' +
                            '</span>';
                    }
                });

                html += '</div></div>';
            });

            mobileContainer.innerHTML = html;
        }

        var toggleBtn = document.getElementById('menu-toggle-btn');
        var mobilePanel = document.getElementById('mobile-menu-panel');
        var menuIcon = document.getElementById('menu-icon');

        if (!toggleBtn || !mobilePanel || !menuIcon) {
            return;
        }

        if (mobilePanel.dataset.menuInit === '1') {
            return;
        }
        mobilePanel.dataset.menuInit = '1';
        var navElement = document.querySelector('#app-header nav') || document.querySelector('nav');

        var isOpen = false;

        function getMenuLayout() {
            var navRect = navElement ? navElement.getBoundingClientRect() : { bottom: 56 };
            var topPx = Math.max(0, Math.floor(navRect.bottom));
            var desiredHeight = Math.floor(window.innerHeight * 0.5);
            var available = Math.max(220, window.innerHeight - topPx - 8);
            return {
                topPx: topPx,
                openHeightPx: Math.min(Math.max(220, desiredHeight), available)
            };
        }

        function openMenu() {
            isOpen = true;
            menuIcon.classList.remove('fa-bars');
            menuIcon.classList.add('fa-xmark');
            mobilePanel.classList.add('menu-open');
            var layout = getMenuLayout();
            mobilePanel.style.setProperty('top', layout.topPx + 'px', 'important');
            mobilePanel.style.setProperty('height', layout.openHeightPx + 'px', 'important');
            mobilePanel.style.setProperty('max-height', layout.openHeightPx + 'px', 'important');
        }

        function closeMenu() {
            isOpen = false;
            menuIcon.classList.remove('fa-xmark');
            menuIcon.classList.add('fa-bars');
            mobilePanel.classList.remove('menu-open');
            mobilePanel.style.removeProperty('height');
            mobilePanel.style.removeProperty('max-height');
        }

        window.addEventListener('resize', function () {
            if (isOpen) {
                openMenu();
            }
        });

        toggleBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            if (!isOpen) {
                openMenu();
            } else {
                closeMenu();
            }
        });

        document.addEventListener('click', function () {
            if (isOpen) {
                closeMenu();
            }
        });

        mobilePanel.addEventListener('click', function (e) {
            e.stopPropagation();
        });
    }

    function applyRandomHeaderBackground(images) {
        var headerBgImg = document.getElementById('random-header-bg');
        if (!headerBgImg || !images || !images.length) {
            return;
        }

        var randomImgUrl = images[Math.floor(Math.random() * images.length)];
        headerBgImg.src = randomImgUrl;
        headerBgImg.onload = function () {
            headerBgImg.classList.remove('opacity-0');
            headerBgImg.classList.add('opacity-100');
        };
    }

    function initRegistrationInfo() {
        var container = document.getElementById('registration-info-container');
        if (!container) {
            return;
        }

        fetch('partials/registration-info.html', { cache: 'no-cache' })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error('HTTP ' + response.status);
                }
                return response.text();
            })
            .then(function (html) {
                var template = document.createElement('template');
                template.innerHTML = html;
                var deadlineElement = template.content.querySelector('time[data-registration-deadline]');
                var deadline = deadlineElement && Date.parse(deadlineElement.getAttribute('datetime'));
                if (!deadlineElement || !Number.isFinite(deadline)) {
                    throw new Error('報名截止時間無效');
                }

                function removeAfterDeadline() {
                    var remaining = deadline - Date.now();
                    if (remaining <= 0) {
                        container.replaceChildren();
                    } else {
                        setTimeout(removeAfterDeadline, Math.min(remaining, 2147483647));
                    }
                }

                if (Date.now() < deadline) {
                    container.replaceChildren(template.content);
                    removeAfterDeadline();
                }
            })
            .catch(function (error) {
                console.error('報名資訊載入失敗:', error);
                container.textContent = '報名資訊載入失敗，請稍後再試。';
                container.className = 'mb-8 text-red-600';
            });
    }

    function loadSharedLayout($, options) {
        var header = $('#app-header');
        if (header.length) {
            header.load(withVersion('partials/header.html'), function () {
                var badge = $('#header-badge');
                if (badge.length) {
                    if (options.badgeText) {
                        badge.text(options.badgeText);
                    }
                    if (options.badgeRemoveClasses) {
                        badge.removeClass(options.badgeRemoveClasses);
                    }
                    if (options.badgeAddClass) {
                        badge.addClass(options.badgeAddClass);
                    }
                }

                applyRandomHeaderBackground(options.backgroundImages || HEADER_BG_IMAGES);
                initHeaderNavigation();
            });
        }

        var footer = $('#app-footer');
        if (footer.length) {
            footer.load(withVersion('partials/footer.html'));
        }
    }

    function getTrainList(data) {
        if (Array.isArray(data)) return data;
        if (data && Array.isArray(data.trains)) return data.trains;
        if (data && Array.isArray(data.data)) return data.data;
        return [];
    }

    function getTrainDirection(train, fallback) {
        return train.TripHeadSign || train.descr || train.direction || fallback || '方向未提供';
    }

    function getTrainEstimate(train) {
        if (train.EstimateTime !== undefined) return train.EstimateTime;
        if (train.arrival !== undefined) return train.arrival;
        return undefined;
    }

    function getArrivalPresentation(train, options) {
        options = options || {};
        var estimate = getTrainEstimate(train);
        var serviceStatus = train.ServiceStatus;
        var serviceStopped = serviceStatus !== undefined && serviceStatus !== null &&
            Number(serviceStatus) !== 0;
        var estimateIsNumber = typeof estimate === 'number' && Number.isFinite(estimate);

        if (serviceStopped || (estimateIsNumber && estimate < 0)) {
            return {
                text: options.noEstimateText || '目前無班次',
                className: 'text-slate-600'
            };
        }
        if (estimate === 0) {
            return {
                text: '🚄進站中',
                className: 'text-green-700 font-extrabold animate-pulse motion-reduce:animate-none'
            };
        }
        if (estimate === 1) {
            return {
                text: options.oneMinuteText || '小於 1 分鐘',
                className: 'text-red-500 font-extrabold animate-pulse motion-reduce:animate-none'
            };
        }
        if (estimateIsNumber) {
            return {
                text: estimate + ' 分鐘內',
                className: 'text-amber-600 font-bold'
            };
        }

        return {
            text: estimate !== undefined && estimate !== '' ? estimate : (options.missingText || options.noEstimateText || '目前無班次'),
            className: 'text-slate-600'
        };
    }

    function initTrainBoard($, containerSelector) {
        var mrtApiUrl = MRT_LRT_API_URL;
        var lrtApiUrl = buildTrainApiUrl('KLRT', 'C4');
        var refreshTimer = null;

        function getNowTime() {
            var now = new Date();
            var hh = String(now.getHours()).padStart(2, '0');
            var mm = String(now.getMinutes()).padStart(2, '0');
            var ss = String(now.getSeconds()).padStart(2, '0');
            return hh + ':' + mm + ':' + ss;
        }

        function createTrainRow(direction, train, isLrt) {
            var presentation = getArrivalPresentation(train, {
                noEstimateText: '目前無班次',
                missingText: '未有班次'
            });

            return '' +
                '<div class="flex-1 flex items-center justify-between bg-slate-50 border border-slate-100 rounded-lg p-2.5 transition-all hover:bg-slate-100/50">' +
                '<span class="text-sm font-bold text-slate-700 flex items-center gap-1.5">' +
                '<i class="fa-solid fa-circle-arrow-right ' + (isLrt ? 'text-emerald-500' : 'text-red-500') + ' text-xs"></i>' +
                direction +
                '</span>' +
                '<span class="text-sm font-semibold ' + presentation.className + '">' + presentation.text + '</span>' +
                '</div>';
        }

        function renderData(data, containerId, timeId, isLrt) {
            var container = document.getElementById(containerId);
            var timeSpan = document.getElementById(timeId);
            if (!container || !timeSpan) {
                return;
            }
            var htmlContent = '';
            var trains = getTrainList(data);

            if (trains.length === 0) {
                htmlContent = '<div class="text-center py-4 text-xs text-slate-400 w-full">目前暫無列車進站資訊</div>';
            } else {
                trains.forEach(function (train) {
                    var direction = getTrainDirection(train, '未定義方向');
                    htmlContent += createTrainRow(direction, train, isLrt);
                });
            }

            container.innerHTML = htmlContent;
            timeSpan.textContent = '更新於 ' + getNowTime();
        }

        async function fetchTrainData(url, containerId, timeId, isLrt) {
            var container = document.getElementById(containerId);
            var timeSpan = document.getElementById(timeId);
            if (!container || !timeSpan) {
                return;
            }
            try {
                var response = await fetch(url);
                if (!response.ok) {
                    throw new Error('API 連線失敗');
                }
                var data = await response.json();
                renderData(data, containerId, timeId, isLrt);
            } catch (error) {
                console.error((isLrt ? 'LRT' : 'MRT') + ' Fetch Error:', error);
                container.innerHTML = '<div class="flex items-center justify-center py-3 text-red-500 text-xs font-semibold gap-1 w-full"><i class="fa-solid fa-circle-exclamation"></i> ' + (isLrt ? '輕軌' : '捷運') + ' API 連線異常</div>';
                timeSpan.textContent = '更新失敗';
            }
        }

        function refreshTrains() {
            fetchTrainData(mrtApiUrl, 'mrt-info-container', 'mrt-update-time', false);
            fetchTrainData(lrtApiUrl, 'lrt-info-container', 'lrt-update-time', true);
        }

        function startRealtimeBoard() {
            refreshTrains();
            if (refreshTimer) {
                clearInterval(refreshTimer);
            }
            refreshTimer = setInterval(refreshTrains, 60000);
        }

        var boardContainer = $(containerSelector);
        if (!boardContainer.length) {
            return;
        }

        boardContainer.load(withVersion('partials/location-train-board.html'), function (response, status) {
            if (status === 'error') {
                boardContainer.html(
                    '<div class="bg-slate-50 border-b border-slate-200 py-3">' +
                    '<div class="flex items-center justify-center py-4 text-red-500 text-sm w-full">' +
                    '<i class="fa-solid fa-circle-exclamation mr-2"></i> 看板載入失敗' +
                    '</div>' +
                    '</div>'
                );
                return;
            }

            startRealtimeBoard();
        });
    }

    function loadTemperatureCard($, containerSelector, callback) {
        var container = $(containerSelector);
        container.load(withVersion('partials/temperature-card.html'), function (response, status, xhr) {
            if (status === 'error') {
                console.error('氣溫卡片載入失敗:', xhr.status, xhr.statusText);
                container.html('<div class="lg:col-span-5 rounded-3xl border border-red-200 p-5 text-sm text-red-600">氣溫卡片載入失敗，請稍後再試。</div>');
            }
            callback(status !== 'error');
        });
    }

    function initCurrentWeatherBoard($, containerSelector, districtSelector) {
        var requestId = 0;
        var previousThemeClass = '';
        function getWeatherTheme(weatherText) {
            if (!weatherText) {
                return { icon: '<i class="fa-solid fa-cloud text-slate-400"></i>', bgClass: 'bg-white' };
            }

            if (weatherText.includes('晴')) {
                return {
                    icon: '<i class="fa-solid fa-sun text-amber-500 animate-spin-slow"></i>',
                    bgClass: 'bg-gradient-to-br from-amber-500/10 to-orange-500/20 border-amber-200/50'
                };
            } else if (weatherText.includes('多雲')) {
                return {
                    icon: '<i class="fa-solid fa-cloud-sun text-sky-500"></i>',
                    bgClass: 'bg-gradient-to-br from-sky-500/10 to-indigo-500/20 border-sky-200/50'
                };
            } else if (weatherText.includes('陰')) {
                return {
                    icon: '<i class="fa-solid fa-cloud text-slate-500"></i>',
                    bgClass: 'bg-gradient-to-br from-slate-500/10 to-slate-600/20 border-slate-300/50'
                };
            } else if (weatherText.includes('雨')) {
                return {
                    icon: '<i class="fa-solid fa-cloud-showers-heavy text-blue-500"></i>',
                    bgClass: 'bg-gradient-to-br from-blue-500/10 to-indigo-600/20 border-blue-200/50'
                };
            }

            return {
                icon: '<i class="fa-solid fa-cloud-sun text-emerald-500"></i>',
                bgClass: 'bg-gradient-to-br from-emerald-500/10 to-teal-500/20 border-emerald-200/50'
            };
        }

        function getWeatherEmoji(weatherText, isNight) {
            weatherText = weatherText || '';
            if (weatherText.includes('雷')) return '⛈️';
            if (weatherText.includes('雨')) return '🌧️';
            if (weatherText.includes('陰')) return '☁️';
            if (weatherText.includes('多雲') && weatherText.includes('晴')) return isNight ? '🌙' : '⛅';
            if (weatherText.includes('多雲')) return '⛅';
            if (weatherText.includes('晴')) return isNight ? '🌙' : '☀️';
            return isNight ? '🌙' : '🌤️';
        }

        function formatObsTime(dateTimeStr) {
            try {
                var date = new Date(dateTimeStr);
                var yyyy = date.getFullYear();
                var mm = String(date.getMonth() + 1).padStart(2, '0');
                var dd = String(date.getDate()).padStart(2, '0');
                var hh = String(date.getHours()).padStart(2, '0');
                var min = String(date.getMinutes()).padStart(2, '0');
                return yyyy + '-' + mm + '-' + dd + ' ' + hh + ':' + min;
            } catch (e) {
                return dateTimeStr;
            }
        }

        function showWeatherError(message) {
            $('#weather-loading').html(
                '<div class="text-red-500 font-semibold flex items-center gap-2">' +
                '<i class="fa-solid fa-triangle-exclamation text-2xl animate-bounce"></i>' +
                message +
                '</div>'
            );
        }

        function fetchWeatherData() {
            var town = districtSelector ? $(districtSelector).val() : null;
            var currentRequestId = ++requestId;
            $('#weather-content').addClass('hidden');
            $('#weather-loading').removeClass('hidden').html(
                '<i class="fa-solid fa-circle-notch fa-spin fa-3x text-emerald-600 mb-4"></i>' +
                '<span class="font-medium">正在為您取得最新氣象觀測數據...</span>'
            );
            if (town) {
                $('#display-location').text('高雄市' + town + ' - 即時氣象');
                $('#weather-station-description').text('高雄市即時氣候觀測');
            }
            $('#weather-update-time').text('更新時間：更新中...');
            $.ajax({
                url: CURRENT_WEATHER_API_URL,
                method: 'GET',
                dataType: 'json',
                data: town ? { town: town } : undefined,
                success: function (response) {
                    if (currentRequestId !== requestId) return;
                    try {
                        if (!response || !Array.isArray(response.stations)) {
                            throw new Error('即時氣象資料格式錯誤');
                        }
                        if (response.stations.length === 0) {
                            showWeatherError('該行政區目前無即時觀測資料');
                            return;
                        }
                        function hasTemperature(value) {
                            return (typeof value === 'string' || typeof value === 'number') &&
                                String(value).trim() !== '' && Number.isFinite(Number(value));
                        }
                        function hasWeather(value) {
                            return typeof value === 'string' && value.trim() !== '';
                        }
                        var station = null;
                        var bestScore = 0;
                        response.stations.forEach(function (item) {
                            if (!item || typeof item.county !== 'string' || !item.county.trim() ||
                                typeof item.town !== 'string' || !item.town.trim() ||
                                (town && item.town !== town) ||
                                typeof item.obsTime !== 'string' || !item.obsTime.trim() ||
                                !Number.isFinite(new Date(item.obsTime).getTime())) return;
                            var score = Number(hasWeather(item.weather)) + Number(hasTemperature(item.airTemperature)) +
                                Number(hasTemperature(item.dailyHigh)) + Number(hasTemperature(item.dailyLow));
                            if (score > bestScore) {
                                bestScore = score;
                                station = item;
                            }
                        });
                        if (!station) {
                            showWeatherError('該行政區目前無可用的即時觀測資料');
                            return;
                        }
                        function formatTemperature(value) {
                            return hasTemperature(value) ? Number(value).toFixed(1) : '--';
                        }
                        var countyName = station.county;
                        var townName = station.town;
                        var weatherText = hasWeather(station.weather) ? station.weather : '';
                        var currentTemp = formatTemperature(station.airTemperature);
                        var highTemp = formatTemperature(station.dailyHigh);
                        var lowTemp = formatTemperature(station.dailyLow);
                        var obsTimeFormatted = formatObsTime(station.obsTime);
                        var theme = getWeatherTheme(weatherText);
                        var observationDate = new Date(station.obsTime);
                        var isNight = observationDate.getHours() >= 18 || observationDate.getHours() < 6;

                        $('#display-location').text(countyName + townName + ' - 即時氣象');
                        if (districtSelector) {
                            $('#weather-station-description').text(station.stationName ? '觀測站：' + station.stationName : '高雄市即時氣候觀測');
                        }
                        $('#info-temp').text(currentTemp);
                        $('#info-weather-text').text(weatherText || '--');
                        $('#info-high').text(highTemp === '--' ? '--' : highTemp + '°C');
                        $('#info-low').text(lowTemp === '--' ? '--' : lowTemp + '°C');
                        $('#weather-update-time').html('<i class="fa-solid fa-clock mr-1 text-slate-400"></i>更新時間：' + obsTimeFormatted);
                        $('#info-icon').text(weatherText ? getWeatherEmoji(weatherText, isNight) : '—');
                        $('#weather-bg-icon').html(theme.icon);
                        $('#card-weather').removeClass(previousThemeClass).addClass(theme.bgClass);
                        previousThemeClass = theme.bgClass;
                        $('#weather-loading').addClass('hidden');
                        $('#weather-content').removeClass('hidden');
                    } catch (error) {
                        console.error('氣象資料讀取錯誤:', error);
                        showWeatherError('氣象資料格式異常，請稍後再試');
                    }
                },
                error: function (xhr, status, error) {
                    if (currentRequestId !== requestId) return;
                    console.error('氣象資料讀取錯誤:', error);
                    showWeatherError('氣象 API 連線異常，請稍後再試');
                }
            });
        }

        var container = $(containerSelector);
        container.load(withVersion('partials/current-weather-board.html'), function (response, status, xhr) {
            if (status === 'error') {
                console.error('氣象看板載入失敗:', xhr.status, xhr.statusText);
                container.html('<div class="mb-8 rounded-3xl border border-red-200 p-5 text-sm text-red-600">氣象看板載入失敗，請稍後再試。</div>');
                return;
            }
            loadTemperatureCard($, '#current-weather-temperature-card', function () {
                if (districtSelector) {
                    $(districtSelector).on('change', fetchWeatherData);
                }
                fetchWeatherData();
            });
        });
    }

    function initIndexPage($) {
        loadSharedLayout($, {
            badgeText: '智慧行動生活+',
            badgeRemoveClasses: 'bg-emerald-700 bg-slate-700',
            badgeAddClass: 'bg-orange-600',
            backgroundImages: HEADER_BG_IMAGES
        });
        initTrainBoard($, '#index-train-board-container');

        function updateCurrentCourse() {
            $.getJSON('jsons/schedule.json', function (schedule) {
                var now = new Date();
                var rocYear = now.getFullYear() - 1911;
                var month = String(now.getMonth() + 1).padStart(2, '0');
                var date = String(now.getDate()).padStart(2, '0');
                var todayKey = rocYear + '/' + month + '/' + date;
                var currentHourStr = String(now.getHours()).padStart(2, '0');
                var currentMinStr = String(now.getMinutes()).padStart(2, '0');
                $('#current-time-display').html('<i class="fa-solid fa-clock mr-1 text-orange-400"></i>目前時間：' + todayKey + ' ' + currentHourStr + ':' + currentMinStr);

                var currentTimeVal = now.getHours() * 60 + now.getMinutes();
                var todayCourses = schedule[todayKey];
                var activeCourse = null;
                var nextCourse = null;

                if (todayCourses && todayCourses.length > 0) {
                    for (var i = 0; i < todayCourses.length; i++) {
                        var course = todayCourses[i];
                        var times = course.time.split('~');
                        var startParts = times[0].split(':');
                        var endParts = times[1].split(':');
                        var startTimeVal = parseInt(startParts[0], 10) * 60 + parseInt(startParts[1], 10);
                        var endTimeVal = parseInt(endParts[0], 10) * 60 + parseInt(endParts[1], 10);

                        if (currentTimeVal >= startTimeVal && currentTimeVal < endTimeVal) {
                            activeCourse = course;
                            break;
                        } else if (startTimeVal > currentTimeVal) {
                            if (!nextCourse || startTimeVal < nextCourse.startVal) {
                                nextCourse = {
                                    time: course.time,
                                    name: course.name,
                                    room: course.room,
                                    teacher: maskTeacherName(course.teacher),
                                    startVal: startTimeVal
                                };
                            }
                        }
                    }
                }

                var cardBody = $('#current-course-body');

                if (activeCourse) {
                    cardBody.html(
                        '<div class="flex flex-col md:flex-row md:items-center justify-between gap-6">' +
                        '<div class="flex items-center gap-5">' +
                        '<div class="w-16 h-16 rounded-2xl bg-orange-500 text-white flex items-center justify-center text-3xl shadow-md shadow-orange-100 shrink-0 animate-pulse">' +
                        '<i class="fa-solid fa-school"></i>' +
                        '</div>' +
                        '<div>' +
                        '<div class="flex items-center gap-2">' +
                        '<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-600 animate-pulse">進行中</span>' +
                        '<span class="text-sm text-slate-500 font-semibold"><i class="fa-solid fa-clock mr-1"></i>' + activeCourse.time + '</span>' +
                        '</div>' +
                        '<h3 class="text-xl md:text-2xl font-black text-slate-800 mt-1">' + activeCourse.name + '</h3>' +
                        '</div>' +
                        '</div>' +
                        '<div class="flex flex-wrap gap-3 md:gap-6 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-8 shrink-0">' +
                        '<div class="flex items-center gap-2">' +
                        '<div class="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500">' +
                        '<i class="fa-solid fa-chalkboard-user text-orange-400"></i>' +
                        '</div>' +
                        '<div>' +
                        '<p class="text-[10px] font-bold text-slate-400 uppercase leading-none">講師</p>' +
                        '<p class="text-slate-700 font-black mt-0.5">' + maskTeacherName(activeCourse.teacher) + '</p>' +
                        '</div>' +
                        '</div>' +
                        '<div class="flex items-center gap-2">' +
                        '<div class="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500">' +
                        '<i class="fa-solid fa-map-pin text-orange-400"></i>' +
                        '</div>' +
                        '<div>' +
                        '<p class="text-[10px] font-bold text-slate-400 uppercase leading-none">上課教室</p>' +
                        '<p class="text-orange-600 font-black mt-0.5">' + activeCourse.room + '</p>' +
                        '</div>' +
                        '</div>' +
                        '</div>' +
                        '</div>'
                    );
                } else if (nextCourse) {
                    cardBody.html(
                        '<div class="flex flex-col md:flex-row md:items-center justify-between gap-6 py-2">' +
                        '<div class="flex items-center gap-5">' +
                        '<div class="w-16 h-16 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-3xl shadow-md shadow-amber-100 shrink-0">' +
                        '<i class="fa-solid fa-mug-hot"></i>' +
                        '</div>' +
                        '<div>' +
                        '<div class="flex items-center gap-2">' +
                        '<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-600">下堂預告</span>' +
                        '<span class="text-sm text-slate-500 font-semibold"><i class="fa-solid fa-clock mr-1"></i>' + nextCourse.time + '</span>' +
                        '</div>' +
                        '<h3 class="text-xl md:text-2xl font-black text-slate-800 mt-1">' + nextCourse.name + '</h3>' +
                        '</div>' +
                        '</div>' +
                        '<div class="flex flex-wrap gap-3 md:gap-6 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-8 shrink-0">' +
                        '<div class="flex items-center gap-2">' +
                        '<div class="w-10 h-10 rounded-xl bg-amber-500 text-white border border-slate-100 flex items-center justify-center text-slate-500">' +
                        '<i class="fa-solid fa-chalkboard-user"></i>' +
                        '</div>' +
                        '<div>' +
                        '<p class="text-[10px] font-bold text-slate-400 uppercase leading-none">講師</p>' +
                        '<p class="text-slate-700 font-black mt-0.5">' + nextCourse.teacher + '</p>' +
                        '</div>' +
                        '</div>' +
                        '<div class="flex items-center gap-2">' +
                        '<div class="w-10 h-10 rounded-xl  bg-amber-500 text-white border border-slate-100 flex items-center justify-center text-slate-500">' +
                        '<i class="fa-solid fa-location-dot"></i>' +
                        '</div>' +
                        '<div>' +
                        '<p class="text-[10px] font-bold text-slate-400 uppercase leading-none">教室</p>' +
                        '<p class="text-slate-700 font-black mt-0.5">' + nextCourse.room + '</p>' +
                        '</div>' +
                        '</div>' +
                        '</div>' +
                        '</div>'
                    );
                } else {
                    cardBody.html(
                        '<div class="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 text-center sm:text-left">' +
                        '<div class="flex flex-col sm:flex-row items-center gap-4">' +
                        '<div class="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200/50 flex items-center justify-center text-slate-400 text-2xl">' +
                        '<i class="fa-solid fa-calendar-xmark"></i>' +
                        '</div>' +
                        '<div>' +
                        '<h3 class="text-lg font-bold text-slate-700">目前非上課時間</h3>' +
                        '<p class="text-slate-400 text-sm mt-0.5">今天已無後續課程，好好休息吧！</p>' +
                        '</div>' +
                        '</div>' +
                        '<div class="text-xs text-orange-500 font-semibold bg-orange-50 px-4 py-2 rounded-full border border-orange-200/50">' +
                        '今日日期：' + todayKey +
                        '</div>' +
                        '</div>'
                    );
                }
            }).fail(function () {
                $('#current-course-body').html(
                    '<div class="text-red-500 font-semibold flex items-center justify-center gap-2 py-4">' +
                    '<i class="fa-solid fa-triangle-exclamation text-2xl animate-bounce"></i>' +
                    '課表資料載入失敗，請確認 schedule.json 檔案是否存在' +
                    '</div>'
                );
            });
        }

        initCurrentWeatherBoard($, '#index-current-weather-board');
        updateCurrentCourse();
        setInterval(updateCurrentCourse, 60000);
    }

    function calculateCourseStatistics(schedule, now) {
        var plannedCourses = [
            ['電腦網路概論', 24],
            ['GPT輔助程式設計', 40],
            ['商務軟體系統規劃與分析', 56],
            ['網站伺服器管理實務', 24],
            ['資料庫設計原則與方法', 32],
            ['資料庫應用與開發實務', 72],
            ['網頁前端程式設計與開發', 80],
            ['伺服端程式設計與開發', 160],
            ['行動裝置APP程式設計', 40],
            ['行動裝置APP開發與製作', 144],
            ['專題製作', 168],
            ['其他', 60]
        ];
        var rows = plannedCourses.map(function (course) {
            return { name: course[0], planned: course[1], scheduled: 0, completed: 0 };
        });
        var byName = Object.create(null);
        rows.forEach(function (row) { byName[row.name] = row; });

        if (!schedule || typeof schedule !== 'object' || Array.isArray(schedule) ||
            !Number.isFinite(now)) {
            throw new Error('課表資料格式錯誤');
        }

        Object.keys(schedule).forEach(function (dateKey) {
            var dateParts = /^(\d{2,3})\/(\d{2})\/(\d{2})$/.exec(dateKey);
            if (!dateParts || !Array.isArray(schedule[dateKey])) {
                throw new Error('課表日期或內容格式錯誤：' + dateKey);
            }
            var year = Number(dateParts[1]) + 1911;
            var month = Number(dateParts[2]);
            var day = Number(dateParts[3]);
            var date = new Date(Date.UTC(year, month - 1, day));
            if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 ||
                date.getUTCDate() !== day) {
                throw new Error('課表日期無效：' + dateKey);
            }

            schedule[dateKey].forEach(function (course) {
                var time = course && typeof course.time === 'string' &&
                    /^(\d{2}):(\d{2})~(\d{2}):(\d{2})$/.exec(course.time);
                if (!course || typeof course.name !== 'string' || !course.name.trim() || !time) {
                    throw new Error('課程名稱或時間格式錯誤：' + dateKey);
                }
                var startHour = Number(time[1]);
                var startMinute = Number(time[2]);
                var endHour = Number(time[3]);
                var endMinute = Number(time[4]);
                var start = startHour * 60 + startMinute;
                var end = endHour * 60 + endMinute;
                if (startHour > 23 || endHour > 23 || startMinute > 59 || endMinute > 59 ||
                    end - start !== 50) {
                    throw new Error('課程時段須為 50 分鐘：' + dateKey + ' ' + course.time);
                }
                var row = byName[course.name.trim()] || byName['其他'];
                row.scheduled++;
                var endTime = date.getTime() + (end - 8 * 60) * 60000;
                if (endTime <= now) row.completed++;
            });
        });
        return rows;
    }

    function renderCourseStatisticsRows(tableBody, rows) {
        var totals = rows.reduce(function (result, row) {
            result.planned += row.planned;
            result.scheduled += row.scheduled;
            result.completed += row.completed;
            return result;
        }, { planned: 0, scheduled: 0, completed: 0 });

        tableBody.replaceChildren();
        rows.concat([{
            name: '總計',
            planned: totals.planned,
            scheduled: totals.scheduled,
            completed: totals.completed,
            isTotal: true
        }]).forEach(function (row) {
            var tr = document.createElement('tr');
            var ratio = row.completed / row.planned;
            var ratioTextColor = '';
            if (row.isTotal) {
                tr.className = 'border-t-2 border-slate-200 bg-slate-100 font-bold';
            } else {
                tr.className = 'border-b border-slate-100 last:border-0 odd:bg-slate-50 hover:bg-sky-100 transition-colors';
            }
            if (row.name !== '其他') {
                if (ratio >= 1) ratioTextColor = 'text-red-700';
                else if (ratio >= 0.8) ratioTextColor = 'text-orange-700';
                else if (ratio > 0.5) ratioTextColor = 'text-yellow-600';
                else if (ratio > 0) ratioTextColor = 'text-green-700';
            }

            var values = [
                row.name,
                row.planned,
                row.scheduled,
                row.completed,
                (ratio * 100).toFixed(2) + '%'
            ];
            values.forEach(function (value, index) {
                var cell = document.createElement(index === 0 ? 'th' : 'td');
                if (index === 0) cell.scope = 'row';
                var textColor = index === 0 ? 'text-slate-800' :
                    index === 2 ? 'text-blue-700' :
                    index >= 3 ? (ratioTextColor || 'text-slate-700') : 'text-slate-700';
                cell.className = index === 0 ?
                    'px-4 py-3 text-left font-semibold ' + textColor :
                    'px-4 py-3 text-center tabular-nums ' + textColor;
                if (row.isTotal) cell.className += ' font-bold';
                cell.textContent = value;
                tr.appendChild(cell);
            });
            tableBody.appendChild(tr);
        });
    }

    function initCourseStatisticsPage($) {
        loadSharedLayout($, {
            badgeText: '本期排課時數統計',
            badgeAddClass: 'bg-red-700',
            backgroundImages: HEADER_BG_IMAGES
        });

        var tableBody = document.getElementById('course-statistics-body');
        var status = document.getElementById('course-statistics-status');
        if (!tableBody || !status) return;
        var requestId = 0;

        function loadStatistics() {
            var currentId = ++requestId;
            fetch('jsons/schedule.json', { cache: 'no-store' }).then(function (response) {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.json();
            }).then(function (schedule) {
                if (currentId !== requestId) return;
                var now = Date.now();
                var rows = calculateCourseStatistics(schedule, now);
                renderCourseStatisticsRows(tableBody, rows);
                status.className = 'text-right text-sm text-slate-500';
                status.textContent = '資料更新時間：' + new Date(now).toLocaleString('zh-TW', {
                    timeZone: 'Asia/Taipei', hour12: false
                });
            }).catch(function (error) {
                if (currentId !== requestId) return;
                console.error('課程統計資料載入失敗:', error);
                tableBody.replaceChildren();
                status.className = 'text-right text-sm text-red-600';
                status.textContent = '無法產生統計，請確認課表資料後重新整理。';
            });
        }

        loadStatistics();
        setInterval(loadStatistics, 60000);
    }

    function initCoursePage($) {
        loadSharedLayout($, {
            badgeText: '詳細課表查詢',
            badgeAddClass: 'bg-red-700',
            backgroundImages: HEADER_BG_IMAGES
        });

        $.ajax({
            url: 'jsons/schedule.json',
            method: 'GET',
            dataType: 'json',
            success: function (data) {
                var courseDatabase = data;
                var monthMeta = MONTH_META;

                var calendarGrid = document.getElementById('calendar-grid');
                var calendarTitle = document.getElementById('calendar-title');
                var selectedDateStr = document.getElementById('selected-date-str');
                var dayScheduleList = document.getElementById('day-schedule-list');

                function showDayDetail(dateKey) {
                    selectedDateStr.textContent = dateKey + ' (星期' + getChineseWeekDay(dateKey) + ')';
                    var courses = courseDatabase[dateKey];

                    if (!courses || courses.length === 0) {
                        dayScheduleList.innerHTML = '<div class="text-center text-slate-400 py-12"><i class="fa-solid fa-mug-hot text-3xl mb-3 block text-emerald-500"></i>本日無安排職訓課程！</div>';
                        return;
                    }

                    dayScheduleList.innerHTML = courses.map(function (c, index) {
                        var roomName = String(c.room || '').trim();
                        var isNonC501 = roomName.toUpperCase() !== 'C501' && roomName !== '';
                        var cleanTeacher = maskTeacherName(c.teacher) || '未安排';
                        var cardBg = isNonC501 ? 'bg-amber-50/80 border-amber-300' : 'bg-emerald-50/40 border-emerald-100 hover:border-emerald-200';
                        var badgeColor = isNonC501 ? 'bg-amber-100 text-amber-900 border border-amber-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200';
                        var roomBadge = isNonC501
                            ? '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-extrabold bg-amber-500 text-white animate-pulse"><i class="fa-solid fa-triangle-exclamation mr-1"></i> 跨教室: ' + roomName + '</span>'
                            : '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-900">' + (roomName || '未指定') + '</span>';

                        return '' +
                            '<div class="' + cardBg + ' border rounded-xl p-4 transition-all hover:shadow-md relative overflow-hidden">' +
                            (isNonC501 ? '<div class="absolute top-0 left-0 h-full w-1.5 bg-amber-500"></div>' : '') +
                            '<div class="flex justify-between items-center mb-2 pl-1">' +
                            '<span class="text-xs font-semibold px-2.5 py-1 rounded ' + badgeColor + '">第 ' + (index + 1) + ' 節課</span>' +
                            '<span class="text-sm font-medium text-slate-500"><i class="fa-regular fa-clock mr-1 text-slate-400"></i> ' + c.time + '</span>' +
                            '</div>' +
                            '<h3 class="font-bold text-slate-800 text-base mb-2 pl-1">' + c.name + '</h3>' +
                            '<div class="grid grid-cols-2 gap-2 text-xs text-slate-600 pl-1">' +
                            '<div><i class="fa-solid fa-chalkboard-user mr-1 text-emerald-600"></i> 講師：' + cleanTeacher + '</div>' +
                            '<div class="flex items-center gap-1"><i class="fa-solid fa-location-dot mr-1 text-emerald-600"></i> 教室：' + roomBadge + '</div>' +
                            '</div>' +
                            '</div>';
                    }).join('');
                }

                function selectDate(dateKey) {
                    showDayDetail(dateKey);
                    document.querySelectorAll('#calendar-grid button').forEach(function (b) {
                        b.classList.remove('ring-4', 'ring-emerald-400', 'ring-amber-400');
                    });

                    var targetBtn = document.querySelector('#calendar-grid button[data-date="' + dateKey + '"]');
                    if (!targetBtn) {
                        return;
                    }

                    var lessons = courseDatabase[dateKey];
                    var hasNonC501 = false;
                    if (lessons) {
                        hasNonC501 = lessons.some(function (c) {
                            var room = String(c.room || '').trim().toUpperCase();
                            return room !== 'C501' && room !== '';
                        });
                    }
                    targetBtn.classList.add('ring-4', hasNonC501 ? 'ring-amber-400' : 'ring-emerald-400');
                }

                function renderCalendar(yearMonth) {
                    var meta = monthMeta[yearMonth];
                    calendarTitle.textContent = meta.name + ' 課表';
                    calendarGrid.innerHTML = '';

                    for (var i = 0; i < meta.startWeekDay; i++) {
                        var emptyDiv = document.createElement('div');
                        emptyDiv.className = "bg-slate-100/50 rounded-xl";
                        calendarGrid.appendChild(emptyDiv);
                    }

                    for (var day = 1; day <= meta.days; day++) {
                        var dayStr = day < 10 ? '0' + day : String(day);
                        var fullDateKey = yearMonth + '/' + dayStr;
                        var lessons = courseDatabase[fullDateKey];
                        var hasCourse = !!lessons;
                        var lessonCount = hasCourse ? lessons.length : 0;
                        var hasNonC501 = false;

                        if (hasCourse) {
                            hasNonC501 = lessons.some(function (c) {
                                var room = String(c.room || '').trim().toUpperCase();
                                return room !== 'C501' && room !== '';
                            });
                        }

                        var dayBtn = document.createElement('button');
                        dayBtn.setAttribute('data-date', fullDateKey);

                        var bgClass = '';
                        if (hasCourse) {
                            if (hasNonC501) {
                                bgClass = 'bg-amber-50/90 border-amber-400 hover:bg-amber-100 text-amber-900 font-semibold shadow-sm ring-1 ring-amber-300';
                            } else {
                                bgClass = 'bg-emerald-50/90 border-emerald-300 text-emerald-900 hover:bg-emerald-100 font-semibold shadow-sm';
                            }
                        } else {
                            bgClass = 'bg-white border-slate-100 text-slate-400 hover:bg-slate-50';
                        }

                        dayBtn.className = 'p-2 lg:p-1 rounded md:rounded-md lg:rounded-lg flex flex-col justify-between items-center transition-all h-16 border relative ' + bgClass;
                        dayBtn.innerHTML =
                            '<span class="text-xs sm:text-sm md:text-base lg:text-lg">' + day + '</span>' +
                            (hasCourse ? '<span class="text-xs sm:text-sm md:text-base lg:text-lg ' + (hasNonC501 ? 'bg-amber-600' : 'bg-emerald-600') + ' text-white px-1.5 py-0.2  rounded font-normal scale-90 block">' + lessonCount + '節</span>' : '') +
                            (hasNonC501
                                ? '<span class="absolute top-1 right-1 flex h-2.5 w-2.5"><span class="ping-radar absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75"></span><span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-600"></span></span>'
                                : '');

                        dayBtn.addEventListener('click', function (e) {
                            selectDate(e.currentTarget.getAttribute('data-date'));
                        });
                        calendarGrid.appendChild(dayBtn);
                    }
                }

                document.querySelectorAll('input[name="month-group"]').forEach(function (radio) {
                    radio.addEventListener('change', function (e) {
                        renderCalendar(e.target.value);
                        if (e.target.value === todayMonthKey) {
                            selectDate(todayKey);
                        } else {
                            dayScheduleList.innerHTML = '<div class="text-center text-slate-400 py-12"><i class="fa-solid fa-arrow-pointer text-3xl mb-3 block text-slate-300"></i>請點擊左側有標記課程的日期來查看詳細課表</div>';
                            selectedDateStr.textContent = '請選擇月曆中的日期';
                        }
                    });
                });

                var now = new Date();
                var rocYear = now.getFullYear() - 1911;
                var curMonth = String(now.getMonth() + 1).padStart(2, '0');
                var curDay = String(now.getDate()).padStart(2, '0');
                var todayKey = rocYear + '/' + curMonth + '/' + curDay;
                var todayMonthKey = rocYear + '/' + curMonth;
                var initialMonth = selectInitialMonth(todayMonthKey);

                renderCalendar(initialMonth);
                selectDate(todayKey);
            },
            error: function (xhr, status, error) {
                console.error("無法載入 schedule.json", error);
                document.getElementById('calendar-grid').innerHTML = '<div class="col-span-7 flex flex-col items-center justify-center text-rose-500 gap-2 py-12"><i class="fa-solid fa-circle-exclamation text-3xl"></i><span class="font-bold">載入課表失敗！</span></div>';
            }
        });
    }

    function initMonthPage($) {
        loadSharedLayout($, {
            badgeText: '整月課表一覽',
            badgeAddClass: 'bg-red-700',
            backgroundImages: HEADER_BG_IMAGES
        });

        $.ajax({
            url: 'jsons/schedule.json',
            method: 'GET',
            dataType: 'json',
            success: function (data) {
                var courseDatabase = data;
                var monthMeta = MONTH_META;

                var rowsContainer = document.getElementById('schedule-rows');
                var monthLabel = document.getElementById('target-month-label');
                var noDataAlert = document.getElementById('no-data-alert');

                function renderPDFStyleSchedule(yearMonth) {
                    var meta = monthMeta[yearMonth];
                    monthLabel.textContent = meta.name;
                    rowsContainer.innerHTML = '';

                    var totalDaysWithClass = 0;
                    var rowsHtml = '';

                    for (var day = 1; day <= meta.days; day++) {
                        var dayStr = String(day).padStart(2, '0');
                        var fullDateKey = yearMonth + '/' + dayStr;
                        var lessons = courseDatabase[fullDateKey];

                        if (lessons && lessons.length > 0) {
                            totalDaysWithClass++;
                            var weekday = '星期' + getChineseWeekDay(fullDateKey);
                            var isWeekend = weekday === '星期六' || weekday === '星期日';
                            var dayBgClass = isWeekend ? 'bg-rose-50/50' : 'bg-white';
                            var weekdayColorClass = isWeekend ? 'text-rose-600' : 'text-slate-600';

                            rowsHtml += '<tr class="' + dayBgClass + ' page-break">';
                            rowsHtml += '<td class="font-bold text-slate-800">' + fullDateKey + '</td>';
                            rowsHtml += '<td class="font-semibold ' + weekdayColorClass + '">' + weekday + '</td>';

                            for (var p = 0; p < 8; p++) {
                                var lesson = lessons[p];
                                if (lesson) {
                                    var roomName = String(lesson.room || '').trim();
                                    var isNonC501 = roomName.toUpperCase() !== 'C501' && roomName !== '';
                                    var teacherName = maskTeacherName(lesson.teacher);
                                    rowsHtml +=
                                        '<td class="p-1 text-center transition-all ' + (isNonC501 ? 'bg-amber-50/80' : '') + '">' +
                                        '<div class="font-extrabold text-slate-800 text-[11px] leading-snug mb-0.5">' + lesson.name + '</div>' +
                                        '<div class="text-[10px] text-slate-500 font-medium">' +
                                        '<span class="' + (isNonC501 ? 'text-amber-700 font-bold' : 'text-emerald-700') + '">' + (roomName || 'C501') + '</span>' +
                                        '<span class="mx-0.5">·</span>' +
                                        '<span>' + (teacherName || '未安排') + '</span>' +
                                        '</div>' +
                                        '</td>';
                                } else {
                                    rowsHtml += '<td class="bg-slate-50/30 text-slate-300">-</td>';
                                }
                            }
                            rowsHtml += '</tr>';
                        }
                    }

                    if (totalDaysWithClass === 0) {
                        noDataAlert.classList.remove('hidden');
                        rowsContainer.innerHTML = '';
                    } else {
                        noDataAlert.classList.add('hidden');
                        rowsContainer.innerHTML = rowsHtml;
                    }
                }

                document.querySelectorAll('input[name="month-group"]').forEach(function (radio) {
                    radio.addEventListener('change', function (e) {
                        renderPDFStyleSchedule(e.target.value);
                    });
                });

                var now = new Date();
                var rocYear = now.getFullYear() - 1911;
                var curMonth = String(now.getMonth() + 1).padStart(2, '0');
                var todayMonthKey = rocYear + '/' + curMonth;
                var initialMonth = selectInitialMonth(todayMonthKey);

                renderPDFStyleSchedule(initialMonth);
            },
            error: function (xhr, status, error) {
                console.error("無法取得 schedule.json", error);
                document.getElementById('schedule-rows').innerHTML = '<tr><td colspan="10" class="text-center text-rose-500 font-bold py-6">載入課表失敗！</td></tr>';
            }
        });
    }

    function initCourseDetailPage($) {
        loadSharedLayout($, {
            badgeText: '課程報名與詳細介紹',
            badgeRemoveClasses: 'bg-orange-600 bg-red-700 bg-slate-700',
            badgeAddClass: 'bg-emerald-600',
            backgroundImages: HEADER_BG_IMAGES
        });
    }

    function initLocationPage($) {
        loadSharedLayout($, {
            badgeText: '分署位置與交通資訊',
            badgeAddClass: 'bg-emerald-700',
            backgroundImages: HEADER_BG_IMAGES
        });
        initTrainBoard($, '#location-train-board-container');
    }

    function initMRTStationMap() {
        var map = document.getElementById('mrt-map');
        var select = document.getElementById('map-station-select');
        var panel = document.getElementById('map-arrivals');
        var content = document.getElementById('map-arrivals-content');
        var close = document.getElementById('map-arrivals-close');
        if (!map || !select || !panel || !content || !close) return;

        // Coordinates correspond to the 2060 × 2954 system map.
        var stations = [
            [778, 646, [['RK1', '岡山車站']]], [778, 720, [['R24', '岡山高醫']]],
            [778, 793, [['R23', '橋頭火車站']]], [778, 865, [['R22A', '橋頭糖廠']]],
            [778, 939, [['R22', '青埔']]], [778, 1010, [['R21', '都會公園']]],
            [728, 1076, [['R20', '後勁']]], [683, 1145, [['R19', '楠梓科技園區']]],
            [683, 1210, [['R18', '油廠國小']]], [683, 1276, [['R17', '世運']]],
            [683, 1343, [['R16', '左營']]], [683, 1412, [['R15', '生態園區']]],
            [683, 1483, [['R14', '巨蛋']]], [699, 1561, [['R13', '凹子底'], ['C24', '愛河之心']]],
            [683, 1656, [['R12', '後驛']]], [683, 1735, [['R11', '高雄車站']]],
            [683, 1866, [['R10', '美麗島'], ['O5', '美麗島']]], [683, 2050, [['R9', '中央公園']]],
            [722, 2155, [['R8', '三多商圈']]], [790, 2245, [['R7', '獅甲']]],
            [950, 2433, [['R6', '凱旋'], ['C3', '前鎮之星']]], [1000, 2530, [['R5', '前鎮高中']]],
            [1058, 2615, [['R4A', '草衙']]], [1115, 2695, [['R4', '高雄國際機場']]],
            [1185, 2790, [['R3', '小港']]],
            [280, 1970, [['O1', '哈瑪星'], ['C14', '哈瑪星']]], [416, 1870, [['O2', '鹽埕埔']]],
            [528, 1870, [['O4', '前金']]], [824, 1870, [['O6', '信義國小']]],
            [924, 1870, [['O7', '文化中心']]], [1088, 1870, [['O8', '五塊厝']]],
            [1220, 1870, [['O9', '苓雅運動園區']]], [1360, 1870, [['O10', '衛武營']]],
            [1473, 1870, [['O11', '鳳山西站']]], [1585, 1870, [['O12', '鳳山']]],
            [1680, 1870, [['O13', '大東']]], [1791, 1870, [['O14', '鳳山國中']]],
            [1952, 1870, [['OT1', '大寮']]],
            [1030, 2308, [['C1', '籬仔內']]], [1030, 2363, [['C2', '凱旋瑞田']]],
            [874, 2508, [['C4', '凱旋中華']]], [708, 2508, [['C5', '夢時代']]],
            [615, 2490, [['C6', '經貿園區']]], [559, 2409, [['C7', '軟體園區']]],
            [515, 2342, [['C8', '高雄展覽館']]], [455, 2273, [['C9', '旅運中心']]],
            [405, 2205, [['C10', '光榮碼頭']]], [363, 2149, [['C11', '真愛碼頭']]],
            [320, 2095, [['C12', '駁二大義']]], [280, 2041, [['C13', '駁二蓬萊']]],
            [280, 1875, [['C15', '壽山公園']]], [280, 1810, [['C16', '文武聖殿']]],
            [280, 1744, [['C17', '鼓山區公所']]], [280, 1677, [['C18', '鼓山']]],
            [280, 1609, [['C19', '馬卡道']]], [302, 1561, [['C20', '臺鐵美術館']]],
            [370, 1561, [['C21', '美術館']]], [435, 1561, [['C21A', '內惟藝術中心']]],
            [500, 1561, [['C22', '聯合醫院']]], [585, 1561, [['C23', '龍華國小']]],
            [824, 1561, [['C25', '新上國小']]], [916, 1561, [['C26', '大順民族']]],
            [985, 1574, [['C27', '灣仔內']]], [1029, 1622, [['C28', '高雄高工']]],
            [1029, 1678, [['C29', '樹德家商']]], [1029, 1733, [['C30', '科工館']]],
            [1029, 1813, [['C31', '聖功醫院']]], [1029, 1906, [['C32', '凱旋公園']]],
            [1029, 1967, [['C33', '衛生局']]], [1029, 2024, [['C34', '五權國小']]],
            [1029, 2103, [['C35', '凱旋武昌']]], [1029, 2159, [['C36', '凱旋二聖']]],
            [1029, 2248, [['C37', '輕軌機廠']]]
        ];
        var requestId = 0;
        var timer = null;
        var selectedIndex = -1;
        var buttons = [];

        function stationLabel(group) {
            return group.map(function (station) { return station[0] + ' ' + station[1]; }).join(' / ');
        }

        function loadArrivals() {
            var currentId = ++requestId;
            var group = stations[selectedIndex][2];
            content.replaceChildren();
            group.forEach(function (station) {
                var line = station[0].startsWith('C') ? 'C' : station[0].startsWith('O') ? 'O' : 'R';
                var colors = {
                    R: { card: 'bg-red-50 border-red-200/80', badge: 'bg-red-600', arrow: 'text-red-500' },
                    O: { card: 'bg-orange-50 border-orange-200/80', badge: 'bg-orange-600', arrow: 'text-orange-500' },
                    C: { card: 'bg-emerald-50 border-emerald-200/80', badge: 'bg-emerald-600', arrow: 'text-emerald-500' }
                }[line];
                var section = document.createElement('div');
                section.className = 'mb-3 last:mb-0 rounded-xl shadow-sm border p-4 ' + colors.card;
                var heading = document.createElement('h3');
                heading.className = 'flex items-center gap-2 border-b border-slate-200 pb-2 pr-10 mb-3 font-extrabold text-slate-800';
                var badge = document.createElement('span');
                badge.className = 'inline-flex items-center justify-center rounded-full w-6 h-6 text-xs font-black text-white ' + colors.badge;
                badge.textContent = line;
                var name = document.createElement('span');
                name.textContent = station[1] + ' (' + station[0] + ')';
                heading.append(badge, name);
                var result = document.createElement('div');
                result.className = 'flex flex-col gap-3 text-sm text-slate-600';
                result.textContent = '正在查詢列車到站資訊...';
                section.append(heading, result);
                content.appendChild(section);

                var system = station[0].startsWith('C') ? 'KLRT' : 'KRTC';
                var url = buildTrainApiUrl(system, station[0]);
                fetch(url).then(function (response) {
                    if (!response.ok) throw new Error('HTTP ' + response.status);
                    return response.json();
                }).then(function (trains) {
                    if (currentId !== requestId) return;
                    if (!Array.isArray(trains)) throw new Error('列車資料格式錯誤');
                    result.replaceChildren();
                    if (!trains.length) {
                        result.textContent = '目前暫無列車到站資訊';
                        return;
                    }
                    trains.forEach(function (train) {
                        var row = document.createElement('div');
                        row.className = 'flex items-center justify-between gap-3 bg-slate-50 border border-slate-100 rounded-lg p-2.5';
                        var direction = document.createElement('span');
                        direction.className = 'font-bold text-slate-700 flex items-center gap-1.5';
                        var arrow = document.createElement('i');
                        arrow.className = 'fa-solid fa-circle-arrow-right text-xs ' + colors.arrow;
                        var directionText = document.createElement('span');
                        directionText.textContent = getTrainDirection(train);
                        direction.append(arrow, directionText);
                        var time = document.createElement('span');
                        time.className = 'font-semibold text-slate-600';
                        var presentation = getArrivalPresentation(train);
                        time.className = 'font-semibold ' + presentation.className;
                        time.textContent = presentation.text;
                        row.append(direction, time);
                        result.appendChild(row);
                    });
                }).catch(function (error) {
                    if (currentId !== requestId) return;
                    console.error('站點到站資訊讀取失敗:', station[0], error);
                    result.textContent = '無法取得到站資訊，請稍後再試。';
                });
            });
        }

        function chooseStation(index, optionValue) {
            selectedIndex = index;
            select.value = optionValue || index + ':' + stations[index][2][0][0];
            buttons.forEach(function (button, buttonIndex) {
                button.classList.toggle('is-selected', buttonIndex === index);
            });
            panel.classList.remove('hidden');
            loadArrivals();
            if (timer) clearInterval(timer);
            timer = setInterval(loadArrivals, 60000);
        }

        stations.forEach(function (station, index) {
            var label = stationLabel(station[2]);
            station[2].forEach(function (route) {
                var option = document.createElement('option');
                option.value = index + ':' + route[0];
                option.textContent = route[0] + ' ' + route[1];
                if (station[2].length > 1) {
                    option.textContent += '（轉乘 ' + station[2].filter(function (other) {
                        return other !== route;
                    }).map(function (other) { return other[0]; }).join('、') + '）';
                }
                option.className = route[0].startsWith('C') ? 'mrt-option-light-rail' :
                    route[0].startsWith('O') ? 'mrt-option-orange' : 'mrt-option-red';
                select.appendChild(option);
            });
            var button = document.createElement('button');
            button.type = 'button';
            button.className = 'mrt-map-station';
            button.style.left = (station[0] / 2060 * 100) + '%';
            button.style.top = (station[1] / 2954 * 100) + '%';
            button.title = label;
            button.setAttribute('aria-label', label);
            button.tabIndex = -1;
            button.addEventListener('click', function () { chooseStation(index); });
            map.appendChild(button);
            buttons.push(button);
        });
        function closeArrivals() {
            requestId++;
            clearInterval(timer);
            timer = null;
            selectedIndex = -1;
            select.value = '';
            buttons.forEach(function (button) { button.classList.remove('is-selected'); });
            panel.classList.add('hidden');
        }
        select.addEventListener('change', function () {
            if (select.value === '') {
                closeArrivals();
            } else {
                chooseStation(Number(select.value.split(':')[0]), select.value);
            }
        });
        close.addEventListener('click', closeArrivals);
    }

    function initActivityKaoPage($) {
        loadSharedLayout($, {
            badgeText: '高雄近期活動',
            badgeRemoveClasses: 'bg-orange-600 bg-red-700 bg-slate-700',
            badgeAddClass: 'bg-yellow-500',
            backgroundImages: HEADER_BG_IMAGES
        });
        initKaohsiungEvents();
    }

    function initHospitalKaoPage($) {
        loadSharedLayout($, {
            badgeText: '高雄市醫療機構查詢',
            badgeRemoveClasses: 'bg-orange-600 bg-red-700 bg-slate-700',
            badgeAddClass: 'bg-yellow-500',
            backgroundImages: HEADER_BG_IMAGES
        });
    }

    function initHospitalSearch() {
        // 預設 Cloudflare Worker 即時 API 網址
        const DEFAULT_API_URL = "https://hospital-kao.jhliao0408.workers.dev/";
        const DEFAULT_DISTRICT = "前鎮區";

        // 應用程式狀態
        const state = {
          allData: [],
          filteredData: [],
          district: DEFAULT_DISTRICT,
          keyword: "",
          department: "",
          institutionType: "",
          currentPage: 1,
          itemsPerPage: 15,
          allDepartments: [],
        };

        let debounceTimer = null;

        // DOM 元素參照
        const els = {
          districtSelect: document.getElementById("districtSelect"),
          institutionTypeSelect: document.getElementById("institutionTypeSelect"),
          keywordInput: document.getElementById("keywordInput"),
          clearKeywordBtn: document.getElementById("clearKeywordBtn"),
          departmentSelect: document.getElementById("departmentSelect"),
          departmentTags: document.getElementById("departmentTags"),
          clearAllFiltersBtn: document.getElementById("clearAllFiltersBtn"),
          resultCount: document.getElementById("resultCount"),
          activeFilterHint: document.getElementById("activeFilterHint"),
          pageInfoTop: document.getElementById("pageInfoTop"),
          loadingState: document.getElementById("loadingState"),
          errorState: document.getElementById("errorState"),
          errorReasonText: document.getElementById("errorReasonText"),
          retryFetchBtn: document.getElementById("retryFetchBtn"),
          cardsGrid: document.getElementById("cardsGrid"),
          emptyState: document.getElementById("emptyState"),
          emptyResetBtn: document.getElementById("emptyResetBtn"),
          pagination: document.getElementById("pagination"),
        };

        // HTML 轉義工具，避免 XSS
        function escapeHtml(str) {
          return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
        }

        function departmentColor(dept) {
          const index = state.allDepartments.indexOf(dept);
          return (index * 137.508) % 360;
        }

        // 判斷醫院或診所：優先使用資料中的類別欄位，缺欄位時依機構名稱推論
        function getInstitutionType(item) {
          const typeKeys = [
            "機構類別",
            "機構類型",
            "機構種類",
            "機構性質",
            "機構型態",
            "機構別",
            "醫療機構類別",
            "類別",
          ];

          for (const key of typeKeys) {
            const rawType = String(item[key] ?? "").trim();
            if (!rawType) continue;
            if (rawType.includes("診所")) return "診所";
            if (rawType.includes("醫院")) return "醫院";
          }

          const name = item.機構名稱 || "";
          if (
            name.includes("醫院") ||
            name.includes("醫學中心") ||
            name.includes("醫療中心") ||
            name.includes("綜合醫院") ||
            name.includes("專科醫院")
          ) {
            return "醫院";
          }
          if (
            name.includes("診所") ||
            name.includes("門診部") ||
            name.includes("衛生所") ||
            name.includes("醫務室")
          ) {
            return "診所";
          }
          return "";
        }

        // 載入資料陣列並重新建立篩選選項
        function setData(rawList) {
          const normalized = Array.isArray(rawList)
            ? rawList.map((item, idx) => ({
                Seq: item["Seq"] ?? String(idx + 1),
                機構名稱: String(item["機構名稱"] ?? "未命名機構").trim(),
                機構代碼: String(item["機構代碼"] ?? "-").trim(),
                地址: String(item["地址"] ?? "").trim(),
                行政區: String(item["行政區"] ?? "").trim(),
                電話: String(item["電話"] ?? "").trim(),
                機構類別: String(
                  item["機構類別"] ??
                  item["機構類型"] ??
                  item["機構種類"] ??
                  item["機構性質"] ??
                  item["機構型態"] ??
                  item["機構別"] ??
                  item["醫療機構類別"] ??
                  item["類別"] ??
                  ""
                ).trim(),
                附設科別: Array.isArray(item["附設科別"])
                  ? item["附設科別"].map((d) => String(d).trim()).filter(Boolean)
                  : [],
              })).map((item) => ({
                ...item,
                機構類型: getInstitutionType(item),
              }))
            : [];

          state.allData = normalized;

          // 重置篩選條件
          state.district = DEFAULT_DISTRICT;
          state.keyword = "";
          state.department = "";
          state.institutionType = "";
          state.currentPage = 1;
          els.institutionTypeSelect.value = "";
          els.keywordInput.value = "";
          els.clearKeywordBtn.classList.add("hidden");

          populateFilterOptions();
          els.districtSelect.value = state.district;
          applyFilters();
        }

        // 動態萃取行政區與附設科別選項（含數量統計）
        function populateFilterOptions() {
          // 行政區統計與繁體中文排序
          const districtCount = {};
          state.allData.forEach((item) => {
            if (item.行政區) {
              districtCount[item.行政區] = (districtCount[item.行政區] || 0) + 1;
            }
          });
          districtCount[DEFAULT_DISTRICT] = districtCount[DEFAULT_DISTRICT] || 0;
          const districts = Object.keys(districtCount).sort((a, b) =>
            a.localeCompare(b, "zh-Hant")
          );

          els.districtSelect.innerHTML = `<option value="">全部行政區 (${state.allData.length})</option>`;
          districts.forEach((dist) => {
            const opt = document.createElement("option");
            opt.value = dist;
            opt.textContent = `${dist} (${districtCount[dist]})`;
            els.districtSelect.appendChild(opt);
          });

          // 附設科別統計（依數量高到低排序）
          const deptCount = {};
          state.allData.forEach((item) => {
            item.附設科別.forEach((dept) => {
              deptCount[dept] = (deptCount[dept] || 0) + 1;
            });
          });

          const departments = Object.keys(deptCount).sort((a, b) => {
            if (deptCount[b] !== deptCount[a]) return deptCount[b] - deptCount[a];
            return a.localeCompare(b, "zh-Hant");
          });
          state.allDepartments = departments;

          els.departmentSelect.innerHTML = `<option value="">全部科別 (${departments.length} 種)</option>`;
          departments.forEach((dept) => {
            const opt = document.createElement("option");
            opt.value = dept;
            opt.textContent = `${dept} (${deptCount[dept]})`;
            els.departmentSelect.appendChild(opt);
          });

          renderDepartmentTags();
        }

        // 渲染快速科別篩選標籤（最多顯示前 16 個熱門科別，避免畫面過度擁擠）
        function renderDepartmentTags() {
          const displayDepts = state.allDepartments.slice(0, 16);
          const isAll = !state.department;

          let html = `
            <button
              type="button"
              data-dept=""
              aria-pressed="${isAll}"
              class="dept-tag px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                isAll
                  ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:border-teal-300 hover:text-teal-700"
              }"
            >
              全部
            </button>
          `;

          displayDepts.forEach((dept) => {
            const active = state.department === dept;
            html += `
              <button
                type="button"
                data-dept="${escapeHtml(dept)}"
                aria-pressed="${active}"
                style="--dept-hue: ${departmentColor(dept)}"
                class="dept-tag department-color px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer"
              >
                ${escapeHtml(dept)}
              </button>
            `;
          });

          els.departmentTags.innerHTML = html;

          els.departmentTags.querySelectorAll(".dept-tag").forEach((btn) => {
            btn.addEventListener("click", () => {
              const dept = btn.getAttribute("data-dept") || "";
              state.department = dept;
              els.departmentSelect.value = dept;
              state.currentPage = 1;
              renderDepartmentTags();
              applyFilters();
            });
          });
        }

        // 執行篩選邏輯並更新畫面
        function applyFilters() {
          const kw = state.keyword.trim().toLowerCase();

          state.filteredData = state.allData.filter((item) => {
            if (state.district && item.行政區 !== state.district) return false;
            if (state.institutionType && item.機構類型 !== state.institutionType) return false;
            if (state.department && !item.附設科別.includes(state.department)) return false;
            if (kw) {
              const matchName = item.機構名稱.toLowerCase().includes(kw);
              const matchAddr = item.地址.toLowerCase().includes(kw);
              if (!matchName && !matchAddr) return false;
            }
            return true;
          });

          els.resultCount.textContent = state.filteredData.length.toLocaleString();

          const hints = [];
          if (state.district) hints.push(`行政區：${state.district}`);
          if (state.institutionType) hints.push(`類型：${state.institutionType}`);
          if (state.keyword.trim()) hints.push(`關鍵字：「${state.keyword.trim()}」`);
          if (state.department) hints.push(`科別：${state.department}`);
          els.activeFilterHint.textContent = hints.length > 0 ? `（${hints.join("、")}）` : "";

          renderCards();
          renderPagination();
        }

        // 渲染卡片網格（含科別折疊展開與點擊科別直接篩選）
        function renderCards() {
          const total = state.filteredData.length;

          if (total === 0) {
            els.cardsGrid.innerHTML = "";
            els.cardsGrid.classList.add("hidden");
            els.emptyState.classList.remove("hidden");
            els.pageInfoTop.textContent = "";
            return;
          }

          els.emptyState.classList.add("hidden");
          els.cardsGrid.classList.remove("hidden");

          const totalPages = Math.ceil(total / state.itemsPerPage);
          if (state.currentPage > totalPages) state.currentPage = totalPages;

          const startIdx = (state.currentPage - 1) * state.itemsPerPage;
          const endIdx = Math.min(startIdx + state.itemsPerPage, total);
          const pageItems = state.filteredData.slice(startIdx, endIdx);

          els.pageInfoTop.textContent = `顯示第 ${startIdx + 1} - ${endIdx} 筆（第 ${state.currentPage} / ${totalPages} 頁）`;

          const MAX_VISIBLE_DEPTS = 6;

          els.cardsGrid.innerHTML = pageItems
            .map((item) => {
              const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${item.機構名稱} ${item.地址}`
              )}`;
              const cleanTel = item.電話.replace(/[^\d+]/g, "");

              const hasExtraDepts = item.附設科別.length > MAX_VISIBLE_DEPTS;
              const deptBadges =
                item.附設科別.length > 0
                  ? item.附設科別
                      .map((dept, i) => {
                        const isHighlighted = state.department && dept === state.department;
                        const hiddenClass = i >= MAX_VISIBLE_DEPTS ? "extra-dept hidden" : "";
                        return `<button type="button" data-filter-dept="${escapeHtml(dept)}" aria-pressed="${Boolean(isHighlighted)}" style="--dept-hue: ${departmentColor(dept)}" class="card-dept-chip department-color ${hiddenClass} inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border transition cursor-pointer">${escapeHtml(dept)}</button>`;
                      })
                      .join("") +
                    (hasExtraDepts
                      ? `<button type="button" class="toggle-extra-depts inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer" data-extra-count="${item.附設科別.length - MAX_VISIBLE_DEPTS}">+${item.附設科別.length - MAX_VISIBLE_DEPTS} 展開全部</button>`
                      : "")
                  : `<span class="text-xs text-slate-400">未提供科別資訊</span>`;

              return `
                <article class="clinic-card bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex flex-col justify-between h-full">
                  <div>
                    <!-- 頂部：行政區與機構類型徽章 -->
                    <div class="flex items-center justify-between gap-2 mb-3">
                      <div class="flex items-center gap-1.5">
                        <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-100">
                          ${escapeHtml(item.行政區 || "高雄市")}
                        </span>
                        ${
                          item.機構類型
                            ? `<span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                item.機構類型 === "醫院"
                                  ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                                  : "bg-amber-50 text-amber-700 border border-amber-100"
                              }">${escapeHtml(item.機構類型)}</span>`
                            : ""
                        }
                      </div>
                    </div>

                    <!-- 機構名稱 -->
                    <h2 class="text-lg font-bold text-slate-800 leading-snug mb-3.5">
                      ${escapeHtml(item.機構名稱)}
                    </h2>

                    <!-- 地址與電話 -->
                    <div class="space-y-2.5 text-sm">
                      <a
                        href="${mapUrl}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="group flex items-start gap-2 text-slate-600 hover:text-teal-700 transition"
                        title="在 Google Maps 中開啟"
                      >
                        <svg class="w-4 h-4 text-teal-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span class="leading-snug group-hover:underline">${escapeHtml(item.地址 || "無地址資料")}</span>
                      </a>

                      ${
                        item.電話
                          ? `
                        <a
                          href="tel:${escapeHtml(cleanTel)}"
                          class="inline-flex items-center gap-2 text-slate-600 hover:text-teal-700 transition"
                        >
                          <svg class="w-4 h-4 text-teal-600 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          <span class="font-medium tracking-wide">${escapeHtml(item.電話)}</span>
                        </a>
                      `
                          : `
                        <div class="inline-flex items-center gap-2 text-slate-400">
                          <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          <span>無電話資料</span>
                        </div>
                      `
                      }
                    </div>
                  </div>

                  <!-- 底部：附設科別標籤 -->
                  <div class="mt-4 pt-3.5 border-t border-slate-100">
                    <div class="text-[11px] font-medium text-slate-400 mb-2">附設科別（點擊標籤可直接篩選）</div>
                    <div class="flex flex-wrap gap-1.5">
                      ${deptBadges}
                    </div>
                  </div>
                </article>
              `;
            })
            .join("");

          // 綁定卡片內科別標籤點擊篩選事件
          els.cardsGrid.querySelectorAll(".card-dept-chip").forEach((chip) => {
            chip.addEventListener("click", () => {
              const dept = chip.getAttribute("data-filter-dept") || "";
              state.department = dept;
              els.departmentSelect.value = dept;
              state.currentPage = 1;
              renderDepartmentTags();
              applyFilters();
            });
          });

          // 綁定科別展開／收合按鈕
          els.cardsGrid.querySelectorAll(".toggle-extra-depts").forEach((btn) => {
            btn.addEventListener("click", () => {
              const container = btn.parentElement;
              const extras = container.querySelectorAll(".extra-dept");
              const isExpanded = btn.getAttribute("data-expanded") === "true";

              extras.forEach((el) => el.classList.toggle("hidden", isExpanded));
              btn.setAttribute("data-expanded", String(!isExpanded));
              btn.textContent = isExpanded
                ? `+${btn.getAttribute("data-extra-count")} 展開全部`
                : "收合科別";
            });
          });
        }

        // 渲染分頁控制列（含頁碼跳轉）
        function renderPagination() {
          const total = state.filteredData.length;
          const totalPages = Math.ceil(total / state.itemsPerPage);

          if (totalPages <= 1) {
            els.pagination.classList.add("hidden");
            els.pagination.innerHTML = "";
            return;
          }

          els.pagination.classList.remove("hidden");

          const prevDisabled = state.currentPage <= 1;
          const nextDisabled = state.currentPage >= totalPages;

          els.pagination.innerHTML = `
            <p class="text-sm text-slate-500">
              第 <span class="font-semibold text-slate-800">${state.currentPage}</span> 頁，共
              <span class="font-semibold text-slate-800">${totalPages}</span> 頁
            </p>
            <div class="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                id="prevPageBtn"
                ${prevDisabled ? "disabled" : ""}
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                ← 上一頁
              </button>
              <div class="flex items-center gap-1.5 text-sm text-slate-600 px-2">
                <span>前往第</span>
                <input
                  id="jumpPageInput"
                  type="number"
                  min="1"
                  max="${totalPages}"
                  value="${state.currentPage}"
                  class="w-16 px-2 py-1.5 rounded-lg border border-slate-300 text-center text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
                <span>頁</span>
                <button
                  type="button"
                  id="jumpPageBtn"
                  class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-100 hover:text-teal-800 text-slate-700 text-xs font-medium transition cursor-pointer"
                >
                  跳轉
                </button>
              </div>
              <button
                type="button"
                id="nextPageBtn"
                ${nextDisabled ? "disabled" : ""}
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                下一頁 →
              </button>
            </div>
          `;

          const goToPage = (page) => {
            const target = Math.max(1, Math.min(totalPages, page));
            if (target !== state.currentPage) {
              state.currentPage = target;
              renderCards();
              renderPagination();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          };

          document.getElementById("prevPageBtn")?.addEventListener("click", () => goToPage(state.currentPage - 1));
          document.getElementById("nextPageBtn")?.addEventListener("click", () => goToPage(state.currentPage + 1));

          const jumpInput = document.getElementById("jumpPageInput");
          document.getElementById("jumpPageBtn")?.addEventListener("click", () => {
            const num = parseInt(jumpInput.value, 10);
            if (!isNaN(num)) goToPage(num);
          });
          jumpInput?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              const num = parseInt(jumpInput.value, 10);
              if (!isNaN(num)) goToPage(num);
            }
          });
        }

        // 清除所有篩選條件
        function clearAllFilters() {
          state.district = "";
          state.keyword = "";
          state.department = "";
          state.institutionType = "";
          state.currentPage = 1;

          els.districtSelect.value = "";
          els.institutionTypeSelect.value = "";
          els.keywordInput.value = "";
          els.departmentSelect.value = "";
          els.clearKeywordBtn.classList.add("hidden");

          renderDepartmentTags();
          applyFilters();
        }

        // 從固定的 Cloudflare Worker API 載入真實資料
        async function loadFromApi() {
          // 切換 Loading 狀態
          els.cardsGrid.classList.add("hidden");
          els.emptyState.classList.add("hidden");
          els.errorState.classList.add("hidden");
          els.pagination.classList.add("hidden");
          els.loadingState.classList.remove("hidden");

          try {
            const res = await fetch(DEFAULT_API_URL);
            if (!res.ok) {
              throw new Error(`HTTP 錯誤（狀態碼 ${res.status}）`);
            }

            const data = await res.json();
            if (!Array.isArray(data)) {
              throw new Error("回傳格式錯誤：預期為 JSON 陣列。");
            }

            if (data.length === 0) {
              throw new Error("API 回傳了空的資料陣列。");
            }

            setData(data);
            els.loadingState.classList.add("hidden");
          } catch (err) {
            els.loadingState.classList.add("hidden");
            els.cardsGrid.classList.add("hidden");
            els.emptyState.classList.add("hidden");
            els.errorReasonText.textContent = `錯誤原因：${err.message}`;
            els.errorState.classList.remove("hidden");
          }
        }

        // 綁定所有事件監聽器
        els.retryFetchBtn.addEventListener("click", loadFromApi);

        els.districtSelect.addEventListener("change", (e) => {
          state.district = e.target.value;
          state.currentPage = 1;
          applyFilters();
        });

        els.institutionTypeSelect.addEventListener("change", (e) => {
          state.institutionType = e.target.value;
          state.currentPage = 1;
          applyFilters();
        });

        // 關鍵字搜尋支援 150ms 防抖
        els.keywordInput.addEventListener("input", (e) => {
          const val = e.target.value;
          els.clearKeywordBtn.classList.toggle("hidden", !val);
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            state.keyword = val;
            state.currentPage = 1;
            applyFilters();
          }, 150);
        });

        els.clearKeywordBtn.addEventListener("click", () => {
          clearTimeout(debounceTimer);
          state.keyword = "";
          els.keywordInput.value = "";
          els.clearKeywordBtn.classList.add("hidden");
          state.currentPage = 1;
          applyFilters();
          els.keywordInput.focus();
        });

        els.departmentSelect.addEventListener("change", (e) => {
          state.department = e.target.value;
          state.currentPage = 1;
          renderDepartmentTags();
          applyFilters();
        });

        els.clearAllFiltersBtn.addEventListener("click", clearAllFilters);
        els.emptyResetBtn.addEventListener("click", clearAllFilters);

        loadFromApi();
    }

    function initCctvKaoPage($) {
        loadSharedLayout($, {
            badgeText: '南台灣景點即時影像',
            badgeRemoveClasses: 'bg-orange-600 bg-red-700 bg-slate-700',
            badgeAddClass: 'bg-yellow-500',
            backgroundImages: HEADER_BG_IMAGES
        });

        const API_URL = 'https://cctv-kao.jhliao0408.workers.dev/';
        let allData = [];
        let currentCounty = 'ALL';

        const filterTabs = document.getElementById('filterTabs');
        const contentArea = document.getElementById('contentArea');
        const countText = document.getElementById('countText');
        const updateTimeText = document.getElementById('updateTimeText');

        function updateTabCounts() {
            const counts = {
                ALL: allData.length,
                '64000': 0,
                '10013': 0,
                '67000': 0,
                '10014': 0
            };

            allData.forEach(function (item) {
                if (Object.prototype.hasOwnProperty.call(counts, item.CountyCode)) {
                    counts[item.CountyCode] += 1;
                }
            });

            filterTabs.querySelectorAll('.tab-btn').forEach(function (button) {
                const code = button.dataset.code;
                const countElement = button.querySelector('.tab-count');
                if (countElement && Object.prototype.hasOwnProperty.call(counts, code)) {
                    countElement.textContent = counts[code];
                }
            });
        }

        async function loadData() {
            try {
                const response = await fetch(API_URL);
                if (!response.ok) {
                    throw new Error(`HTTP 錯誤 (${response.status})`);
                }
                allData = await response.json();

                if (!Array.isArray(allData)) {
                    throw new Error('回傳資料格式非陣列');
                }

                const firstTime = allData.find(function (item) { return item.UpdateTime; })?.UpdateTime;
                if (firstTime) {
                    updateTimeText.textContent = `資料更新：${firstTime}`;
                }

                updateTabCounts();
                renderCards();
            } catch (error) {
                const message = error instanceof Error ? error.message : String(error);
                contentArea.innerHTML = `
                    <div class="error-msg">
                        <strong>無法載入即時影像資料</strong><br />
                        ${escapeHtml(message)}<br />
                        <small>請確認程式碼中的 API_URL 是否正確且 Worker 已正常部署。</small>
                    </div>
                `;
                countText.textContent = '載入失敗';
            }
        }

        function escapeHtml(value) {
            return String(value || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function getYouTubeId(url) {
            if (!url) return '';
            const match = String(url).match(
                /(?:youtube\.com\/(?:embed\/|watch\?v=|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
            );
            return match ? match[1] : '';
        }

        function renderCards() {
            const filtered = allData.filter(function (item) {
                return currentCounty === 'ALL' || item.CountyCode === currentCounty;
            });

            countText.textContent = `共顯示 ${filtered.length} 處即時影像`;

            if (filtered.length === 0) {
                contentArea.innerHTML = '<div class="state-msg">目前沒有此縣市的即時影像。</div>';
                return;
            }

            const cardsHtml = filtered.map(function (item) {
                const title = escapeHtml(item.Location || '未命名景點');
                const countyName = escapeHtml(item.CountyName || '');
                const countyCode = escapeHtml(item.CountyCode || '');
                const description = escapeHtml(item.Description || '暫無景點介紹');
                const viewType = item.ViewType
                    ? `<span class="badge badge-type">${escapeHtml(item.ViewType)}</span>`
                    : '';

                const videoId = getYouTubeId(item.IFrameURL) || getYouTubeId(item.LiveURL);
                const embedSrc = item.IFrameURL
                    ? item.IFrameURL
                    : videoId
                        ? `https://www.youtube.com/embed/${videoId}`
                        : '';

                let videoHtml = '<div class="video-fallback">無嵌入影像連結</div>';
                if (videoId && embedSrc) {
                    const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
                    videoHtml = `
                        <button
                            type="button"
                            class="yt-facade"
                            data-embed-src="${escapeHtml(embedSrc)}"
                            data-title="${title}"
                            aria-label="播放 ${title} 即時影像"
                        >
                            <img src="${thumbnailUrl}" alt="${title} 縮圖" loading="lazy" />
                            <span class="play-btn" aria-hidden="true"></span>
                        </button>
                    `;
                } else if (embedSrc) {
                    videoHtml = `
                        <iframe
                            src="${escapeHtml(embedSrc)}"
                            title="${title}"
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowfullscreen
                        ></iframe>
                    `;
                }

                const liveLink = item.LiveURL
                    ? `<a class="live-link" href="${escapeHtml(item.LiveURL)}" target="_blank" rel="noopener noreferrer">前往 YouTube 觀看 ↗</a>`
                    : '';
                const statusText = escapeHtml(item.Status || '狀態未知');

                return `
                    <article class="cctv-card">
                        <div class="video-wrapper">${videoHtml}</div>
                        <div class="cctv-card-body">
                            <div class="cctv-card-header">
                                <h2 class="cctv-card-title">${title}</h2>
                                <div class="badges">
                                    <span class="badge badge-${countyCode}">${countyName}</span>
                                    ${viewType}
                                </div>
                            </div>
                            <p class="cctv-card-desc" title="${description}">${description}</p>
                            <div class="cctv-card-footer">
                                <span>狀態：${statusText}</span>
                                ${liveLink}
                            </div>
                        </div>
                    </article>
                `;
            }).join('');

            contentArea.innerHTML = `<div class="cctv-grid">${cardsHtml}</div>`;
        }

        contentArea.addEventListener('click', function (event) {
            const facade = event.target.closest('.yt-facade');
            if (!facade) return;

            const rawSrc = facade.dataset.embedSrc;
            const title = facade.dataset.title || '即時影像';
            const separator = rawSrc.includes('?') ? '&' : '?';

            const iframe = document.createElement('iframe');
            iframe.src = `${rawSrc}${separator}autoplay=1&rel=0`;
            iframe.title = title;
            iframe.allow =
                'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            iframe.allowFullscreen = true;

            facade.replaceWith(iframe);
        });

        filterTabs.addEventListener('click', function (event) {
            const button = event.target.closest('.tab-btn');
            if (!button) return;

            filterTabs.querySelectorAll('.tab-btn').forEach(function (tab) {
                tab.classList.remove('active');
            });
            button.classList.add('active');

            currentCounty = button.dataset.code;
            renderCards();
        });

        loadData();
    }

    function initWeatherKaoPage($) {
        loadSharedLayout($, {
            badgeText: '高雄市一週天氣預報',
            badgeRemoveClasses: 'bg-orange-600 bg-red-700 bg-slate-700',
            badgeAddClass: 'bg-yellow-500',
            backgroundImages: HEADER_BG_IMAGES
        });

        initCurrentWeatherBoard($, '#weather-current-weather-board', '#current-weather-district');

        // 👇 請改成你自己的 Cloudflare Worker 網址（不要在結尾加斜線 /）
        const WORKER_URL = 'https://weather-kao.jhliao0408.workers.dev';

        // 高雄市常用預設行政區（讀取全部資料後會自動以 API 回傳清單更新）
        const DEFAULT_DISTRICT = '前鎮區';
        const contentArea = document.getElementById('contentArea');
        const currentWeatherDistrict = document.getElementById('current-weather-district');

        let allLocations = [];
        let updateTimeText = '更新中...';

        // 依天氣描述關鍵字回傳對應 Emoji 圖示
        function getWeatherEmoji(wxText = '', isNight = false) {
            if (wxText.includes('雷')) return '⛈️';
            if (wxText.includes('雨')) return '🌧️';
            if (wxText.includes('陰')) return '☁️';
            if (wxText.includes('多雲') && wxText.includes('晴')) return isNight ? '🌙' : '⛅';
            if (wxText.includes('多雲')) return '⛅';
            if (wxText.includes('晴')) return isNight ? '🌙' : '☀️';
            return isNight ? '🌙' : '🌤️';
        }

        // 格式化時間字串：回傳 { label: "12/28 週一", period: "晚上", isNight: true }
        function formatPeriod(startTimeStr) {
            const date = new Date(startTimeStr);
            const month = date.getMonth() + 1;
            const day = date.getDate();
            const weekDays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
            const weekDay = weekDays[date.getDay()];
            const hour = date.getHours();
            const isNight = hour >= 18 || hour < 6;
            return {
                label: `${month}/${day} ${weekDay}`,
                period: isNight ? '晚上' : '白天',
                isNight
            };
        }

        // 從 WeatherElement 陣列中依名稱取得對應元素資料
        function findElement(elements, names) {
            if (!Array.isArray(elements)) return null;
            return elements.find(el => names.includes(el.ElementName));
        }

        // 從 ElementValue 物件取出第一個符合的欄位值
        function getVal(timeEntry, candidateKeys) {
            const ev = timeEntry?.ElementValue?.[0] || {};
            for (const key of candidateKeys) {
                if (ev[key] !== undefined && ev[key] !== null && ev[key] !== '') {
                    return ev[key];
                }
            }
            return '-';
        }

        // 渲染單一行政區的天氣畫面
        function renderDistrict(locationObj) {
            if (!locationObj) {
                contentArea.innerHTML = `<div class="status-box error-box">找不到該行政區的天氣資料。</div>`;
                return;
            }

            const elements = locationObj.WeatherElement || [];

            const tEl = findElement(elements, ['平均溫度', '溫度']);
            const maxTEl = findElement(elements, ['最高溫度']);
            const minTEl = findElement(elements, ['最低溫度']);
            const popEl = findElement(elements, ['12小時降雨機率', '降雨機率']);
            const wxEl = findElement(elements, ['天氣現象']);
            const rhEl = findElement(elements, ['平均相對濕度', '相對濕度']);
            const uviEl = findElement(elements, ['紫外線指數']);
            const ciEl = findElement(elements, ['最大舒適度指數', '最小舒適度指數', '舒適度指數']);
            const wsEl = findElement(elements, ['風速']);

            const times = (tEl?.Time || wxEl?.Time || []);
            if (times.length === 0) {
                contentArea.innerHTML = `<div class="status-box error-box">目前無預報時段資料。</div>`;
                return;
            }

            // 整理當下（第 0 筆）重點資料
            const nowInfo = formatPeriod(times[0].StartTime);
            const nowT = getVal(tEl?.Time?.[0], ['Temperature']);
            const nowMaxT = getVal(maxTEl?.Time?.[0], ['MaxTemperature']);
            const nowMinT = getVal(minTEl?.Time?.[0], ['MinTemperature']);
            const nowPop = getVal(popEl?.Time?.[0], ['ProbabilityOfPrecipitation']);
            const nowWx = getVal(wxEl?.Time?.[0], ['Weather']);
            const nowRh = getVal(rhEl?.Time?.[0], ['RelativeHumidity']);
            const nowUvi = getVal(uviEl?.Time?.[0], ['UVIndex']);
            const nowCi = getVal(ciEl?.Time?.[0], ['MaxComfortIndexDescription', 'MinComfortIndexDescription', 'ComfortIndexDescription']);
            const nowWs = getVal(wsEl?.Time?.[0], ['BeaufortScale', 'WindSpeed']);

            const heroEmoji = getWeatherEmoji(nowWx, nowInfo.isNight);

            // 依日期彙整白天與晚上預報，避免重複顯示日期。
            const forecastsByDate = new Map();
            times.forEach((timeItem, idx) => {
                const p = formatPeriod(timeItem.StartTime);
                if (!forecastsByDate.has(p.label)) {
                    forecastsByDate.set(p.label, { day: null, night: null });
                }
                const wx = getVal(wxEl?.Time?.[idx], ['Weather']);
                const pop = getVal(popEl?.Time?.[idx], ['ProbabilityOfPrecipitation']);
                const maxT = getVal(maxTEl?.Time?.[idx], ['MaxTemperature']);
                const minT = getVal(minTEl?.Time?.[idx], ['MinTemperature']);
                forecastsByDate.get(p.label)[p.isNight ? 'night' : 'day'] = {
                    wx,
                    pop: pop === '-' ? '-' : `${pop}%`,
                    maxT,
                    minT,
                    emoji: getWeatherEmoji(wx, p.isNight)
                };
            });

            const renderForecastPeriod = (forecast) => forecast ? `
        <div class="forecast-period">
          <div class="forecast-weather">
            <span class="forecast-icon">${forecast.emoji}</span>
            <span>${forecast.wx}</span>
          </div>
          <div class="forecast-details">
            <span>降雨 ${forecast.pop}</span>
            <span class="forecast-temp">${forecast.minT}° / ${forecast.maxT}°C</span>
          </div>
        </div>
      ` : '<span class="forecast-details">—</span>';

            const rowsHtml = Array.from(forecastsByDate, ([date, forecast]) => `
        <div class="forecast-row">
          <div class="forecast-date">${date}</div>
          ${renderForecastPeriod(forecast.day)}
          ${renderForecastPeriod(forecast.night)}
        </div>
      `).join('');

            // 輸出第二層 + 第三層
            contentArea.innerHTML = `
        <section class="hero-card ${nowInfo.isNight ? 'night' : ''}">
          <div class="hero-top">
            <div class="hero-location">
            <span>目前顯示</span>
              <select id="districtSelect" aria-label="選擇行政區">
                ${allLocations.map(loc => `<option value="${loc.LocationName}" ${loc.LocationName === locationObj.LocationName ? 'selected' : ''}>${loc.LocationName}</option>`).join('')}
              </select>
            </div>
            <span class="hero-period">${nowInfo.label} ${nowInfo.period}</span>
          </div>

          <div class="hero-top">
            <span class="hero-comfort">${nowCi !== '-' ? nowCi : ''}</span>
            <span class="update-time">${updateTimeText}</span>
          </div>

          <div class="hero-main">
            <div class="hero-icon">${heroEmoji}</div>
            <div>
              <div class="hero-temp">${nowT}°C</div>
              <div class="hero-desc">${nowWx}</div>
              <div class="hero-range">最高 ${nowMaxT}°C / 最低 ${nowMinT}°C</div>
            </div>
          </div>
          <div class="hero-metrics">
            <div class="metric-item">
              <div class="metric-label">降雨機率</div>
              <div class="metric-value">💧 ${nowPop === '-' ? '-' : nowPop + '%'}</div>
            </div>
            <div class="metric-item">
              <div class="metric-label">相對濕度</div>
              <div class="metric-value">${nowRh === '-' ? '-' : nowRh + '%'}</div>
            </div>
            <div class="metric-item">
              <div class="metric-label">紫外線指數</div>
              <div class="metric-value">${nowUvi}</div>
            </div>
            <div class="metric-item">
              <div class="metric-label">風速（蒲福風級）</div>
              <div class="metric-value">${nowWs === '-' ? '-' : nowWs + ' 級'}</div>
            </div>
          </div>
        </section>

        <section class="forecast-card">
          <h2 class="section-title">未來一週預報（白天 / 晚上）</h2>
          <div class="forecast-list">
            <div class="forecast-header">
              <span>日期</span>
              <span>白天</span>
              <span>晚上</span>
            </div>
            ${rowsHtml}
          </div>
        </section>
      `;
        }

        // 載入高雄市全部行政區資料（利用 Worker 30 分鐘快取，切換行政區免重新連線）
        async function initWeather() {
            try {
                const res = await fetch(WORKER_URL);
                if (!res.ok) {
                    throw new Error(`HTTP 狀態碼 ${res.status}`);
                }

                const data = await res.json();
                if (!Array.isArray(data) || data.length === 0) {
                    throw new Error('回傳的 Location 陣列為空，請確認 Worker 設定。');
                }

                allLocations = data.filter(loc => loc && typeof loc.LocationName === 'string' && loc.LocationName.trim());
                if (allLocations.length === 0) {
                    throw new Error('回傳的行政區清單為空。');
                }

                const matched = allLocations.find(loc => loc.LocationName === DEFAULT_DISTRICT) || allLocations[0];
                const districtNames = [...new Set(allLocations.map(loc => loc.LocationName))];
                currentWeatherDistrict.replaceChildren(...districtNames.map(name => new Option(name, name)));
                currentWeatherDistrict.value = matched.LocationName;
                currentWeatherDistrict.disabled = false;
                if (matched.LocationName !== DEFAULT_DISTRICT) {
                    currentWeatherDistrict.dispatchEvent(new Event('change'));
                }

                // 顯示更新時間
                const now = new Date();
                const hh = String(now.getHours()).padStart(2, '0');
                const mm = String(now.getMinutes()).padStart(2, '0');
                updateTimeText = `更新 ${hh}:${mm}`;

                renderDistrict(matched);
            } catch (err) {
                console.error('行政區及天氣預報資料讀取錯誤:', err);
                currentWeatherDistrict.replaceChildren(new Option('行政區清單載入失敗', ''));
                currentWeatherDistrict.disabled = true;
                updateTimeText = '連線失敗';
                contentArea.innerHTML = `
          <div class="status-box error-box">
            <strong>無法取得天氣資料</strong><br />
            <small>${err.message}</small><br /><br />
            <small>請確認程式碼中的 <code>WORKER_URL</code> 是否已改成你自己的 Cloudflare Worker 網址。</small>
          </div>
        `;
            }
        }

        // 切換行政區時即時重新渲染
        contentArea.addEventListener('change', (e) => {
            if (e.target.id !== 'districtSelect') return;
            const selectedName = e.target.value;
            renderDistrict(allLocations.find(loc => loc.LocationName === selectedName));
        });

        initWeather();
    }

    function initKaohsiungEvents() {
        var apiUrl = 'https://activity-kao.jhliao0408.workers.dev/';
        var loading = document.getElementById('events-loading');
        var error = document.getElementById('events-error');
        var errorMessage = document.getElementById('events-error-message');
        var empty = document.getElementById('events-empty');
        var grid = document.getElementById('events-grid');
        var count = document.getElementById('events-count');
        var retryButton = document.getElementById('events-retry');
        var modal = document.getElementById('event-modal');
        var modalDialog = document.getElementById('event-modal-dialog');
        var modalContent = document.getElementById('event-modal-content');
        var modalClose = document.getElementById('event-modal-close');
        var modalBackdrop = document.getElementById('event-modal-backdrop');

        if (!loading || !error || !errorMessage || !empty || !grid || !count || !retryButton ||
            !modal || !modalDialog || !modalContent || !modalClose || !modalBackdrop) {
            return;
        }

        var previousFocus = null;
        var previousBodyOverflow = '';

        function safeExternalUrl(value) {
            if (typeof value !== 'string' || !/^https?:\/\//i.test(value.trim())) {
                return '';
            }
            try {
                return new URL(value).href;
            } catch (urlError) {
                return '';
            }
        }

        function formatEventDate(value) {
            var date = new Date(value);
            if (!Number.isFinite(date.getTime())) {
                return '';
            }
            return new Intl.DateTimeFormat('zh-TW', {
                timeZone: 'Asia/Taipei',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).format(date);
        }

        function createTextElement(tagName, className, text) {
            var element = document.createElement(tagName);
            element.className = className;
            element.textContent = text;
            return element;
        }

        function buildMapUrl(event, addressText) {
            var latitude = Number(event.PositionLat);
            var longitude = Number(event.PositionLon);
            var hasCoordinates = event.PositionLat !== null && event.PositionLat !== '' &&
                event.PositionLon !== null && event.PositionLon !== '' &&
                Number.isFinite(latitude) && Number.isFinite(longitude);
            var query = hasCoordinates
                ? latitude + ',' + longitude
                : [event.EventName, addressText].filter(Boolean).join(' ');
            return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
        }

        function createActivityInfoRow(container, label) {
            var row = document.createElement('div');
            row.className = 'grid grid-cols-1 gap-1 border-b border-slate-100 py-3 last:border-0 sm:grid-cols-[8rem_1fr] sm:gap-3';
            row.appendChild(createTextElement('span', 'text-sm font-semibold text-slate-500', label));
            var value = document.createElement('div');
            value.className = 'flex flex-wrap items-center gap-2 text-sm leading-relaxed text-slate-700';
            row.appendChild(value);
            container.appendChild(row);
            return value;
        }

        function formatEventDateTime(value) {
            var date = new Date(value);
            if (!Number.isFinite(date.getTime())) {
                return '';
            }
            return new Intl.DateTimeFormat('zh-TW', {
                timeZone: 'Asia/Taipei',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }).format(date);
        }

        function renderEventModal(event) {
            modalContent.replaceChildren();
            var content = document.createElement('div');
            var images = Array.isArray(event.Images) ? event.Images : [];
            var cover = images.find(function (image) {
                return image && safeExternalUrl(image.URL);
            });
            if (cover) {
                var coverImage = document.createElement('img');
                coverImage.src = safeExternalUrl(cover.URL);
                coverImage.alt = cover.Name || event.EventName;
                coverImage.className = 'max-h-80 w-full bg-slate-100 object-cover';
                content.appendChild(coverImage);
            }

            var details = document.createElement('div');
            details.className = 'space-y-5 p-5 sm:p-6';

            var title = createTextElement('h2', 'pr-10 text-2xl font-black leading-snug text-slate-900 sm:text-3xl', event.EventName);
            title.id = 'event-modal-title';
            details.appendChild(title);

            if (event.Description) {
                var description = document.createElement('section');
                description.className = 'rounded-xl border border-slate-200 bg-white p-4 sm:p-5';
                description.appendChild(createTextElement('h3', 'mb-2 border-b border-slate-100 pb-2 text-base font-bold text-slate-800', '活動介紹'));
                description.appendChild(createTextElement('p', 'whitespace-pre-wrap text-sm leading-7 text-slate-700', event.Description));
                details.appendChild(description);
            }

            var section = document.createElement('section');
            section.className = 'rounded-xl border border-slate-200 bg-white p-4 sm:p-5';
            section.appendChild(createTextElement('h3', 'mb-2 border-b border-slate-100 pb-2 text-base font-bold text-slate-800', '活動資訊'));

            var eventTimes = [formatEventDateTime(event.StartDateTime), formatEventDateTime(event.EndDateTime)].filter(Boolean).join(' 至 ');
            if (eventTimes) {
                createActivityInfoRow(section, '活動時間').appendChild(document.createTextNode(eventTimes));
            }

            var address = event.PostalAddress || {};
            var addressText = [address.City, address.Town, address.StreetAddress].filter(function (part, index, parts) {
                return part && parts.indexOf(part) === index;
            }).join('');
            var addressRow = createActivityInfoRow(section, '地址');
            addressRow.appendChild(document.createTextNode(addressText || '活動地點未提供'));

            var mapLink = createTextElement('a', 'inline-flex items-center gap-1 font-semibold text-emerald-700 transition hover:text-emerald-800 hover:underline', '在 Google 地圖查看');
            mapLink.href = buildMapUrl(event, addressText);
            mapLink.target = '_blank';
            mapLink.rel = 'noopener noreferrer';
            var mapIcon = document.createElement('i');
            mapIcon.className = 'fa-solid fa-map-location-dot';
            mapIcon.setAttribute('aria-hidden', 'true');
            mapLink.prepend(mapIcon);
            addressRow.appendChild(mapLink);

            if (Array.isArray(event.Telephones)) {
                var telephones = event.Telephones.filter(function (phone) {
                    return phone && phone.Tel;
                });
                if (telephones.length) {
                    var phoneRow = createActivityInfoRow(section, '電話');
                    telephones.forEach(function (phone, index) {
                        if (index) {
                            phoneRow.appendChild(document.createTextNode('、'));
                        }
                        var number = String(phone.Tel);
                        var telephone = createTextElement('a', 'font-semibold text-slate-700 hover:underline', number + (phone.Ext ? ' 分機 ' + phone.Ext : ''));
                        telephone.href = 'tel:' + number.replace(/[^\d+]/g, '');
                        phoneRow.appendChild(telephone);
                    });
                }
            }

            var officialUrl = safeExternalUrl(event.WebsiteUrl);
            if (officialUrl) {
                var officialRow = createActivityInfoRow(section, '官方介紹');
                var officialLink = createTextElement('a', 'inline-flex items-center gap-2 rounded-lg bg-rose-600 px-3 py-2 font-bold text-white transition hover:bg-rose-700', '前往官方介紹網頁');
                officialLink.href = officialUrl;
                officialLink.target = '_blank';
                officialLink.rel = 'noopener noreferrer';
                officialLink.appendChild(document.createElement('i')).className = 'fa-solid fa-arrow-up-right-from-square text-xs';
                officialRow.appendChild(officialLink);
            }

            details.appendChild(section);
            content.appendChild(details);
            modalContent.appendChild(content);
        }

        function openEventModal(event, trigger) {
            previousFocus = trigger;
            previousBodyOverflow = document.body.style.overflow;
            renderEventModal(event);
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            modalClose.focus();
        }

        function closeEventModal() {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = previousBodyOverflow;
            if (previousFocus) {
                previousFocus.focus();
                previousFocus = null;
            }
        }

        modalClose.addEventListener('click', closeEventModal);
        modalBackdrop.addEventListener('click', closeEventModal);
        document.addEventListener('keydown', function (event) {
            if (modal.classList.contains('hidden')) {
                return;
            }
            if (event.key === 'Escape') {
                closeEventModal();
                return;
            }
            if (event.key === 'Tab') {
                var focusable = modalDialog.querySelectorAll('a[href], button:not([disabled])');
                if (!focusable.length) {
                    event.preventDefault();
                    modalDialog.focus();
                } else if (event.shiftKey && document.activeElement === focusable[0]) {
                    event.preventDefault();
                    focusable[focusable.length - 1].focus();
                } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
                    event.preventDefault();
                    focusable[0].focus();
                }
            }
        });

        function addOneMonth(date) {
            var oneMonthLater = new Date(date);
            var day = oneMonthLater.getDate();
            oneMonthLater.setDate(1);
            oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
            var lastDayOfMonth = new Date(
                oneMonthLater.getFullYear(),
                oneMonthLater.getMonth() + 1,
                0
            ).getDate();
            oneMonthLater.setDate(Math.min(day, lastDayOfMonth));
            return oneMonthLater;
        }

        function createEventCard(event, now, oneMonthFromNow) {
            var card = document.createElement('article');
            card.className = 'flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500';
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('aria-haspopup', 'dialog');
            card.setAttribute('aria-label', '查看活動詳細資訊：' + event.EventName);

            var imageUrl = '';
            if (Array.isArray(event.Images) && event.Images.length) {
                imageUrl = safeExternalUrl(event.Images[0].URL);
            }

            if (imageUrl) {
                var image = document.createElement('img');
                image.src = imageUrl;
                image.alt = event.Images[0].Name || event.EventName;
                image.loading = 'lazy';
                image.className = 'h-48 w-full object-cover';
                card.appendChild(image);
            } else {
                var imagePlaceholder = document.createElement('div');
                imagePlaceholder.className = 'flex h-48 items-center justify-center bg-gradient-to-br from-emerald-100 via-teal-50 to-cyan-100 text-emerald-600';
                imagePlaceholder.innerHTML = '<i class="fa-solid fa-calendar-days text-5xl" aria-hidden="true"></i>';
                card.appendChild(imagePlaceholder);
            }

            var content = document.createElement('div');
            content.className = 'flex flex-1 flex-col p-5';

            var startDate = new Date(event.StartDateTime);
            var endDate = new Date(event.EndDateTime);
            var isOngoing = startDate <= now;
            var isStartingSoon = !isOngoing && startDate <= oneMonthFromNow;
            var statusText = isOngoing ? '進行中' : (isStartingSoon ? '即將開始' : '尚未開始');
            var statusClass = isOngoing
                ? 'bg-emerald-100 text-emerald-700'
                : (isStartingSoon ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700');
            var badge = createTextElement(
                'span',
                'inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-bold ' +
                    statusClass,
                statusText
            );
            content.appendChild(badge);

            var title = createTextElement('h3', 'mt-3 text-lg font-bold leading-snug text-slate-800', event.EventName);
            content.appendChild(title);

            var dateText = formatEventDate(event.StartDateTime);
            var endDateText = formatEventDate(event.EndDateTime);
            if (dateText && endDateText && dateText !== endDateText) {
                dateText += ' - ' + endDateText;
            }
            var date = createTextElement('p', 'mt-3 flex items-start gap-2 text-sm font-semibold text-slate-600', dateText || '活動日期未提供');
            var dateIcon = document.createElement('i');
            dateIcon.className = 'fa-regular fa-calendar mt-0.5 text-emerald-600';
            dateIcon.setAttribute('aria-hidden', 'true');
            date.prepend(dateIcon);
            content.appendChild(date);

            var address = event.PostalAddress || {};
            var addressText = [address.City, address.Town, address.StreetAddress].filter(function (part, index, parts) {
                return part && parts.indexOf(part) === index;
            }).join('');
            var mapUrl = buildMapUrl(event, addressText);
            var location = document.createElement('div');
            location.className = 'mt-2 flex items-start gap-2 text-sm text-slate-600';
            location.appendChild(createTextElement('span', 'min-w-0 break-words', addressText || '活動地點未提供'));
            var mapLink = createTextElement('a', 'inline-flex shrink-0 items-center justify-center rounded p-1 text-emerald-600 transition hover:bg-emerald-50 hover:text-emerald-700', '');
            mapLink.href = mapUrl;
            mapLink.target = '_blank';
            mapLink.rel = 'noopener noreferrer';
            mapLink.setAttribute('aria-label', '在 Google 地圖查看' + (addressText || event.EventName));
            mapLink.title = '在 Google 地圖查看';
            var mapIcon = document.createElement('i');
            mapIcon.className = 'fa-solid fa-map-location-dot';
            mapIcon.setAttribute('aria-hidden', 'true');
            mapLink.appendChild(mapIcon);
            location.appendChild(mapLink);
            content.appendChild(location);

            if (event.Description) {
                content.appendChild(createTextElement('p', 'mt-3 line-clamp-3 text-sm leading-relaxed text-slate-500', event.Description));
            }

            var feeText = typeof event.FeeInfo === 'string' ? event.FeeInfo.trim() : '';
            var officialUrl = safeExternalUrl(event.WebsiteUrl);
            if (feeText || officialUrl) {
                var footer = document.createElement('div');
                footer.className = 'mt-auto flex items-center gap-3 border-t border-slate-100 pt-4' +
                    (feeText && officialUrl ? ' justify-between' : (officialUrl ? ' justify-end' : ''));
                if (feeText) {
                    footer.appendChild(createTextElement('span', 'text-xs font-medium text-slate-500', feeText));
                }
                if (officialUrl) {
                    var link = createTextElement(
                        'a',
                        'inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-rose-600 px-3 py-2 text-sm font-bold text-white transition hover:bg-rose-700',
                        '前往官方介紹網頁'
                    );
                    link.href = officialUrl;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.appendChild(document.createElement('i')).className = 'fa-solid fa-arrow-up-right-from-square text-xs';
                    footer.appendChild(link);
                }
                content.appendChild(footer);
            }
            card.appendChild(content);
            card.addEventListener('click', function (clickEvent) {
                if (clickEvent.target.closest('a, button')) {
                    return;
                }
                openEventModal(event, card);
            });
            card.addEventListener('keydown', function (keyEvent) {
                if (keyEvent.target.closest('a, button')) {
                    return;
                }
                if (keyEvent.key === 'Enter' || keyEvent.key === ' ') {
                    keyEvent.preventDefault();
                    openEventModal(event, card);
                }
            });
            return card;
        }

        function loadEvents() {
            loading.classList.remove('hidden');
            error.classList.add('hidden');
            empty.classList.add('hidden');
            grid.classList.add('hidden');
            grid.replaceChildren();
            count.textContent = '活動載入中';

            fetch(apiUrl)
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error('HTTP ' + response.status);
                    }
                    return response.json();
                })
                .then(function (data) {
                    if (!data || !Array.isArray(data.value)) {
                        throw new Error('活動資料格式不正確');
                    }

                    var now = new Date();
                    var oneMonthFromNow = addOneMonth(now);
                    var upcomingEvents = data.value.filter(function (event) {
                        var endDate = new Date(event.EndDateTime);
                        return event.EventName && Number.isFinite(endDate.getTime()) &&
                            endDate >= now && event.EventStatus !== 'EventCancelled';
                    });
                    upcomingEvents.sort(function (a, b) {
                        var aStart = new Date(a.StartDateTime);
                        var bStart = new Date(b.StartDateTime);
                        var aOngoing = aStart <= now;
                        var bOngoing = bStart <= now;
                        if (aOngoing !== bOngoing) {
                            return aOngoing ? -1 : 1;
                        }
                        if (aOngoing) {
                            return new Date(a.EndDateTime) - new Date(b.EndDateTime);
                        }
                        return aStart - bStart;
                    });

                    loading.classList.add('hidden');
                    count.textContent = "共" + upcomingEvents.length + ' 場近期活動';
                    if (!upcomingEvents.length) {
                        empty.classList.remove('hidden');
                        return;
                    }

                    var cards = document.createDocumentFragment();
                    upcomingEvents.forEach(function (event) {
                        cards.appendChild(createEventCard(event, now, oneMonthFromNow));
                    });
                    grid.appendChild(cards);
                    grid.classList.remove('hidden');
                })
                .catch(function (loadError) {
                    console.error('高雄活動載入失敗:', loadError);
                    loading.classList.add('hidden');
                    errorMessage.textContent = '活動資料載入失敗，請稍後再試。';
                    error.classList.remove('hidden');
                    count.textContent = '活動載入失敗';
                });
        }

        retryButton.addEventListener('click', loadEvents);
        loadEvents();
    }
    function initMRTPage($) {
        loadSharedLayout($, {
            badgeText: '高雄捷運輕軌到站時間查詢',
            badgeRemoveClasses: 'bg-orange-600 bg-red-700 bg-slate-700',
            badgeAddClass: 'bg-yellow-500',
            backgroundImages: HEADER_BG_IMAGES
        });
        initMRTStationMap();
    }

    function initLibraryPage($) {
        loadSharedLayout($, {
            badgeText: '高雄市圖書館查詢',
            badgeRemoveClasses: 'bg-orange-600 bg-red-700 bg-slate-700',
            badgeAddClass: 'bg-yellow-500',
            backgroundImages: HEADER_BG_IMAGES
        });

        var API_URL = 'https://library-kao.jhliao0408.workers.dev/';
        var rawLibraries = [];
        var filteredLibraries = [];
        var selectedDistrict = '全部';
        var viewMode = 'cards';

        var searchInput = document.getElementById('searchInput');
        var districtPills = document.getElementById('districtPills');
        var viewCardBtn = document.getElementById('viewCardBtn');
        var viewTableBtn = document.getElementById('viewTableBtn');
        var exportCsvBtn = document.getElementById('exportCsvBtn');
        var retryFetchBtn = document.getElementById('retryFetchBtn');

        if (!searchInput || !districtPills || !viewCardBtn || !viewTableBtn || !exportCsvBtn || !retryFetchBtn) {
            return;
        }

        searchInput.addEventListener('input', handleSearch);
        viewCardBtn.addEventListener('click', function () { setViewMode('cards'); });
        viewTableBtn.addEventListener('click', function () { setViewMode('table'); });
        exportCsvBtn.addEventListener('click', exportCSV);
        retryFetchBtn.addEventListener('click', fetchData);
        districtPills.addEventListener('click', function (event) {
            var button = event.target.closest('button[data-district]');
            if (!button) {
                return;
            }
            setDistrict(button.getAttribute('data-district'));
        });

        function fetchData() {
            showLoading(true);
            hideError();

            fetch(API_URL)
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error('HTTP 錯誤碼: ' + response.status);
                    }
                    return response.json();
                })
                .then(function (json) {
                    if (json && Array.isArray(json.Data)) {
                        rawLibraries = json.Data;
                    } else if (Array.isArray(json)) {
                        rawLibraries = json;
                    } else {
                        rawLibraries = [];
                    }

                    buildDistrictPills();
                    applyFilter();
                })
                .catch(function (error) {
                    console.error('載入失敗:', error);
                    showError(error.message);
                })
                .then(function () {
                    showLoading(false);
                });
        }

        function buildDistrictPills() {
            var districtSet = new Set();
            rawLibraries.forEach(function (item) {
                var match = (item['地址'] || '').match(/^(.{2,3}區)/);
                if (match) {
                    districtSet.add(match[1].replace('高雄市', ''));
                }
            });

            var districts = ['全部'].concat(Array.from(districtSet));
            districtPills.innerHTML = districts.map(function (district) {
                var activeClass = district === selectedDistrict
                    ? 'bg-emerald-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200';
                return '<button data-district="' + escapeHtml(district) + '" class="px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all text-sm ' + activeClass + '">' + escapeHtml(district) + '</button>';
            }).join('');
        }

        function setDistrict(district) {
            selectedDistrict = district;
            buildDistrictPills();
            applyFilter();
        }

        function handleSearch() {
            applyFilter();
        }

        function applyFilter() {
            var query = searchInput.value.trim().toLowerCase();

            filteredLibraries = rawLibraries.filter(function (item) {
                var matchDistrict = selectedDistrict === '全部' || (item['地址'] || '').includes(selectedDistrict);
                var matchQuery = !query || Object.values(item).some(function (value) {
                    return String(value).toLowerCase().includes(query);
                });
                return matchDistrict && matchQuery;
            });

            updateStats();
            render();
        }

        function render() {
            var contentArea = document.getElementById('contentArea');
            var cardsContainer = document.getElementById('cardsContainer');
            var tableBody = document.getElementById('tableBody');

            if (!contentArea || !cardsContainer || !tableBody) {
                return;
            }

            if (filteredLibraries.length === 0) {
                cardsContainer.innerHTML =
                    '<div class="col-span-full py-20 text-center text-slate-400 bg-white rounded-2xl border border-slate-100">' +
                    '<i class="fa-solid fa-book-open text-5xl mb-4 text-slate-300"></i>' +
                    '<p class="text-base font-semibold">未找到符合條件的圖書館分館</p>' +
                    '</div>';
                tableBody.innerHTML = '<tr><td colspan="7" class="py-16 text-center text-slate-400 text-base">查無資料</td></tr>';
                contentArea.classList.remove('hidden');
                return;
            }

            var watermarkIcons = ['fa-book-open', 'fa-book', 'fa-book-bookmark', 'fa-book-open-reader', 'fa-building-columns', 'fa-landmark'];

            cardsContainer.innerHTML = filteredLibraries.map(function (lib, index) {
                var hue = (index * 137.508) % 360;
                var watermark = watermarkIcons[index % watermarkIcons.length];
                var fbLink = lib['FB'] && lib['FB'].startsWith('http')
                    ? '<a href="' + escapeHtml(lib['FB']) + '" target="_blank" class="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-semibold">' +
                    '<i class="fa-brands fa-facebook text-base"></i> 粉專' +
                    '</a>'
                    : '<span class="text-xs text-slate-300">無粉專</span>';

                var phoneLink = lib['電話'] && lib['電話'] !== 'X'
                    ? '<a href="tel:07-' + escapeHtml(String(lib['電話']).split('、')[0]) + '" class="text-emerald-700 hover:underline font-mono font-bold">07-' + escapeHtml(lib['電話']) + '</a>'
                    : '<span class="text-slate-400">未提供</span>';

                var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('高雄市立圖書館 ' + (lib['館舍名稱'] || '') + ' ' + (lib['地址'] || ''));
                var openHours = (lib['開放時間'] || '').replace(/\n/g, '<br>');

                return '' +
                    '<div class="lib-card rounded-2xl p-6 shadow-sm lib-card-transition flex flex-col justify-between group" style="--lib-card-hue: ' + hue + '">' +
                    '<div class="relative z-10">' +
                    '<div class="flex items-center justify-between mb-4">' +
                    '<div class="flex items-center gap-1.5">' +
                    '<span class="px-3 py-1 text-xs font-bold bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100">#' + (lib['Seq'] || '--') + '</span>' +
                    '<span class="px-2.5 py-1 text-xs font-semibold bg-slate-100 text-slate-600 rounded-md">閉館: ' + escapeHtml(lib['閉館時間'] || '依規定') + '</span>' +
                    '</div>' +
                    '<div>' + fbLink + '</div>' +
                    '</div>' +
                    '<h3 class="font-bold text-slate-800 text-lg mb-4 group-hover:text-emerald-700 transition-colors flex items-center gap-2">' +
                    '<i class="fa-solid fa-book-bookmark text-emerald-600 text-base"></i>' +
                    '<span>' + escapeHtml(lib['館舍名稱'] || '') + '</span>' +
                    '</h3>' +
                    '<div class="bg-slate-50/70 p-4 rounded-xl space-y-3 text-sm">' +
                    '<div class="flex items-center justify-between">' +
                    '<span class="text-slate-500 font-medium"><i class="fa-solid fa-phone w-5 text-emerald-600"></i> 電話</span>' +
                    '<span>' + phoneLink + '</span>' +
                    '</div>' +
                    '<div class="flex items-start justify-between gap-3">' +
                    '<span class="text-slate-500 font-medium shrink-0"><i class="fa-solid fa-location-dot w-5 text-emerald-600"></i> 地址</span>' +
                    '<a href="' + mapUrl + '" target="_blank" class="text-slate-700 hover:text-emerald-600 text-right truncate group/addr flex items-center gap-1">' +
                    '<span class="truncate">' + escapeHtml(lib['地址'] || '--') + '</span>' +
                    '<i class="fa-solid fa-map-pin text-xs text-red-500 group-hover/addr:text-red-700"></i>' +
                    '</a>' +
                    '</div>' +
                    '<div class="pt-3 border-t border-slate-100">' +
                    '<div class="text-slate-500 font-medium mb-1.5"><i class="fa-regular fa-clock w-5 text-emerald-600"></i> 開放時間:</div>' +
                    '<div class="text-slate-600 text-xs leading-relaxed bg-white p-3 rounded-lg border border-slate-100 font-mono">' + (openHours || '無資料') + '</div>' +
                    '</div>' +
                    '</div>' +
                    '</div>' +
                    '<i class="fa-solid ' + watermark + ' lib-card-watermark" aria-hidden="true"></i>' +
                    '</div>';
            }).join('');

            tableBody.innerHTML = filteredLibraries.map(function (lib) {
                var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('高雄市立圖書館 ' + (lib['館舍名稱'] || '') + ' ' + (lib['地址'] || ''));
                var fbIcon = lib['FB'] && lib['FB'].startsWith('http')
                    ? '<a href="' + escapeHtml(lib['FB']) + '" target="_blank" class="text-blue-600 hover:text-blue-800"><i class="fa-brands fa-facebook text-lg"></i></a>'
                    : '<span class="text-slate-300">-</span>';

                return '' +
                    '<tr class="hover:bg-slate-50 transition-colors text-sm">' +
                    '<td class="py-3.5 px-4 text-center font-mono font-bold text-slate-400">' + (lib['Seq'] || '--') + '</td>' +
                    '<td class="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">' + escapeHtml(lib['館舍名稱'] || '') + '</td>' +
                    '<td class="py-3.5 px-4 font-mono">' + escapeHtml(lib['電話'] || '--') + '</td>' +
                    '<td class="py-3.5 px-4">' +
                    '<a href="' + mapUrl + '" target="_blank" class="text-slate-600 hover:text-emerald-600 flex items-center gap-1.5">' +
                    '<span>' + escapeHtml(lib['地址'] || '--') + '</span>' +
                    '<i class="fa-solid fa-location-dot text-xs text-red-600"></i>' +
                    '</a>' +
                    '</td>' +
                    '<td class="py-3.5 px-4 text-xs whitespace-pre-line text-slate-500 leading-normal">' + escapeHtml(lib['開放時間'] || '--') + '</td>' +
                    '<td class="py-3.5 px-4 font-semibold text-slate-700">' + escapeHtml(lib['閉館時間'] || '--') + '</td>' +
                    '<td class="py-3.5 px-4 text-center">' + fbIcon + '</td>' +
                    '</tr>';
            }).join('');

            contentArea.classList.remove('hidden');
        }

        function setViewMode(mode) {
            var cards = document.getElementById('cardsContainer');
            var table = document.getElementById('tableContainer');
            if (!cards || !table) {
                return;
            }

            viewMode = mode;
            if (mode === 'cards') {
                cards.classList.remove('hidden');
                table.classList.add('hidden');
                viewCardBtn.className = 'px-4 py-2 rounded-lg font-bold transition-all bg-white text-emerald-700 shadow-sm';
                viewTableBtn.className = 'px-4 py-2 rounded-lg font-bold text-slate-600 hover:text-slate-900 transition-all';
            } else {
                cards.classList.add('hidden');
                table.classList.remove('hidden');
                viewTableBtn.className = 'px-4 py-2 rounded-lg font-bold transition-all bg-white text-emerald-700 shadow-sm';
                viewCardBtn.className = 'px-4 py-2 rounded-lg font-bold text-slate-600 hover:text-slate-900 transition-all';
            }
        }

        function updateStats() {
            var total = document.getElementById('statTotal');
            var filtered = document.getElementById('statFiltered');
            if (total) {
                total.textContent = rawLibraries.length;
            }
            if (filtered) {
                filtered.textContent = filteredLibraries.length;
            }
        }

        function exportCSV() {
            if (!filteredLibraries.length) {
                alert('無資料可匯出！');
                return;
            }

            var keys = ['Seq', '館舍名稱', '電話', '傳真', '地址', 'EMAIL', '開放時間', '閉館時間', 'FB'];
            var csv = '\uFEFF' + keys.join(',') + '\n';
            filteredLibraries.forEach(function (item) {
                var row = keys.map(function (key) {
                    return '"' + String(item[key] || '').replace(/"/g, '""') + '"';
                });
                csv += row.join(',') + '\n';
            });

            var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = '高雄市立圖書館館舍名錄-' + new Date().toISOString().slice(0, 10) + '.csv';
            link.click();
        }

        function showLoading(show) {
            var loadingState = document.getElementById('loadingState');
            var contentArea = document.getElementById('contentArea');
            if (!loadingState || !contentArea) {
                return;
            }

            loadingState.classList.toggle('hidden', !show);
            if (show) {
                contentArea.classList.add('hidden');
            }
        }

        function showError(message) {
            var errorState = document.getElementById('errorState');
            var errorMessage = document.getElementById('errorMessage');
            if (!errorState || !errorMessage) {
                return;
            }

            errorState.classList.remove('hidden');
            errorMessage.textContent = message;
        }

        function hideError() {
            var errorState = document.getElementById('errorState');
            if (errorState) {
                errorState.classList.add('hidden');
            }
        }

        function escapeHtml(value) {
            return String(value).replace(/[&<>'"]/g, function (tag) {
                return {
                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    "'": '&#39;',
                    '"': '&quot;'
                }[tag] || tag;
            });
        }

        setViewMode(viewMode);
        fetchData();
    }

    function initAdminPage() {
        if (!document.body.classList.contains('page-admin')) {
            return;
        }

        var uploader = document.getElementById('excel-uploader');
        var uploadButton = document.getElementById('upload-button');
        var fileNameDisplay = document.getElementById('file-name');
        var downloadButton = document.getElementById('download-json');
        var statusDisplay = document.getElementById('status');
        var scheduleData = {};

        if (!uploader || !uploadButton || !fileNameDisplay || !downloadButton || !statusDisplay) {
            return;
        }

        function formatScheduleDate(value, date1904) {
            var year;
            var month;
            var day;
            if (typeof value === 'number') {
                var parsed = XLSX.SSF.parse_date_code(value, { date1904: date1904 });
                if (!parsed) {
                    throw new Error('無效的 Excel 日期：' + value);
                }
                year = parsed.y;
                month = parsed.m;
                day = parsed.d;
            } else if (value instanceof Date) {
                year = value.getFullYear();
                month = value.getMonth() + 1;
                day = value.getDate();
            } else {
                var match = String(value).trim().match(/^(\d{3,4})[\/-](\d{1,2})[\/-](\d{1,2})(?:[T\s].*)?$/);
                if (match) {
                    year = Number(match[1]);
                    if (match[1].length === 3) {
                        year += 1911;
                    }
                    month = Number(match[2]);
                    day = Number(match[3]);
                } else {
                    var parsedDate = new Date(value);
                    if (Number.isNaN(parsedDate.getTime())) {
                        throw new Error('無法辨識的日期：' + value);
                    }
                    year = parsedDate.getFullYear();
                    month = parsedDate.getMonth() + 1;
                    day = parsedDate.getDate();
                }
            }

            var date = new Date(Date.UTC(year, month - 1, day));
            if (!Number.isInteger(year) || year < 1912 || date.getUTCFullYear() !== year ||
                date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
                throw new Error('無效的日期：' + value);
            }
            return (year - 1911) + '/' + String(month).padStart(2, '0') + '/' + String(day).padStart(2, '0');
        }

        uploadButton.addEventListener('click', function () {
            uploader.click();
        });

        uploader.addEventListener('change', function (event) {
            var file = event.target.files[0];
            if (!file) {
                return;
            }

            fileNameDisplay.textContent = '已選擇檔案：' + file.name;
            statusDisplay.textContent = '讀取中...';
            downloadButton.disabled = true;

            var reader = new FileReader();
            reader.onload = function (e) {
                try {
                    var data = new Uint8Array(e.target.result);
                    var workbook = XLSX.read(data, { type: 'array' });
                    var requiredSheets = ['課表', '常用老師以及舊資料對應', '常用課程以及單位課程'];
                    requiredSheets.forEach(function (name) {
                        if (!workbook.Sheets[name]) {
                            throw new Error('缺少工作表：' + name);
                        }
                    });
                    var scheduleSheet = XLSX.utils.sheet_to_json(workbook.Sheets['課表']);
                    var teacherSheet = XLSX.utils.sheet_to_json(workbook.Sheets['常用老師以及舊資料對應']);
                    var courseSheet = XLSX.utils.sheet_to_json(workbook.Sheets['常用課程以及單位課程']);
                    var date1904 = !!(workbook.Workbook && workbook.Workbook.WBProps && workbook.Workbook.WBProps.date1904);

                    var teacherMap = teacherSheet.reduce(function (acc, row) {
                        acc[row['代碼']] = cleanPrefixedName(row['老師姓名']);
                        return acc;
                    }, {});

                    var courseMap = courseSheet.reduce(function (acc, row) {
                        acc[row['代碼']] = cleanPrefixedName(row['課程名稱']);
                        return acc;
                    }, {});

                    scheduleData = {};
                    scheduleSheet.forEach(function (row) {
                        if (!row['日期']) {
                            return;
                        }

                        var formattedDate = formatScheduleDate(row['日期'], date1904);

                        if (!scheduleData[formattedDate]) {
                            scheduleData[formattedDate] = [];
                        }

                        scheduleData[formattedDate].push({
                            time: row['時間'] || '',
                            name: courseMap[row['課程代碼']] || '未知課程',
                            room: row['教室'] || '未指定',
                            teacher: teacherMap[row['教師1代碼']] || '未安排'
                        });
                    });

                    downloadButton.disabled = false;
                    statusDisplay.textContent = '🎉 成功解析 ' + scheduleSheet.length + ' 筆課程！請點擊下方按鈕下載。';
                } catch (err) {
                    console.error('課表解析失敗:', err);
                    statusDisplay.textContent = '❌ 解析失敗，請確認 Excel 格式及工作表是否正確。' + err.message;
                    downloadButton.disabled = true;
                }
            };
            reader.onerror = function () {
                console.error('Excel 讀取失敗:', reader.error);
                statusDisplay.textContent = '❌ 讀取檔案失敗，請重新選擇檔案。';
                downloadButton.disabled = true;
            };
            reader.readAsArrayBuffer(file);
        });

        downloadButton.addEventListener('click', function () {
            var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(scheduleData, null, 2));
            var downloadAnchorNode = document.createElement('a');
            downloadAnchorNode.setAttribute("href", dataStr);
            downloadAnchorNode.setAttribute("download", "schedule.json");
            document.body.appendChild(downloadAnchorNode);
            downloadAnchorNode.click();
            downloadAnchorNode.remove();
        });
    }

    function ensureJQuery(callback) {
        if (typeof window.jQuery !== 'undefined') {
            callback(window.jQuery);
            return;
        }

        var script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js';
        script.onload = function () {
            callback(window.jQuery);
        };
        script.onerror = function () {
            console.error('jQuery 載入失敗');
        };
        document.head.appendChild(script);
    }

    function runPageInitializer($, initializers) {
        var body = document.body;
        var pageKeys = Object.keys(initializers);

        for (var i = 0; i < pageKeys.length; i++) {
            var className = pageKeys[i];
            if (body.classList.contains(className)) {
                initializers[className]($);
                return true;
            }
        }

        return false;
    }

    document.addEventListener('DOMContentLoaded', function () {
        initRegistrationInfo();
        initHeaderNavigation();
        initAdminPage();

        var body = document.body;
        if (body.classList.contains('page-hospital-kao')) {
            initHospitalSearch();
        }

        var jqueryPageInitializers = {
            'page-index': initIndexPage,
            'page-course': initCoursePage,
            'page-course-statistics': initCourseStatisticsPage,
            'page-course-detail': initCourseDetailPage,
            'page-month': initMonthPage,
            'page-location': initLocationPage,
            'page-activity-kao': initActivityKaoPage,
            'page-hospital-kao': initHospitalKaoPage,
            'page-weather-kao': initWeatherKaoPage,
            'page-cctv-kao': initCctvKaoPage,
            'page-mrt': initMRTPage,
            'page-library': initLibraryPage
        };
        var needsJQuery = Object.keys(jqueryPageInitializers).some(function (className) {
            return body.classList.contains(className);
        });

        if (!needsJQuery) {
            return;
        }

        ensureJQuery(function ($) {
            runPageInitializer($, jqueryPageInitializers);
        });
    });
})();
