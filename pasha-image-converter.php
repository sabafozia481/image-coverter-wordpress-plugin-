<?php
/**
 * Plugin Name: Pasha Image Converter
 * Description: A modern, browser-based image converter tool. Supports PNG, JPG, and WebP.
 * Version: 1.0.0
 * Author: Antigravity
 * License: GPL2
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Register and enqueue scripts and styles.
 */
function pasha_ic_enqueue_assets() {
	// Register styles
	wp_register_style(
		'pasha-ic-style',
		plugins_url( 'assets/css/style.css', __FILE__ ),
		array(),
		'1.0.0'
	);

	// Register scripts
	wp_register_script(
		'pasha-ic-script',
		plugins_url( 'assets/js/script.js', __FILE__ ),
		array(),
		'1.0.0',
		true
	);
}
add_action( 'wp_enqueue_scripts', 'pasha_ic_enqueue_assets' );

/**
 * Shortcode to display the image converter tool.
 */
function pasha_ic_shortcode() {
	// Enqueue assets only when shortcode is used
	wp_enqueue_style( 'pasha-ic-style' );
	wp_enqueue_script( 'pasha-ic-script' );

	ob_start();
	?>
	<div id="pasha-ic-app" class="pasha-ic-container">
		<div class="pasha-ic-card">
			<header class="pasha-ic-header">
				<h1><?php echo esc_html__( 'Image Converter Pro', 'pasha-ic' ); ?></h1>
				<p><?php echo esc_html__( 'Fast & Secure Browser-Based Conversion', 'pasha-ic' ); ?></p>
			</header>

			<div class="pasha-ic-upload-box" id="pasha-ic-dropzone">
				<div class="pasha-ic-upload-content">
					<div class="pasha-ic-icon-upload">
						<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-upload-cloud"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
					</div>
					<h3><?php echo esc_html__( 'Upload your image', 'pasha-ic' ); ?></h3>
					<p><?php echo esc_html__( 'Drag & drop or click to select', 'pasha-ic' ); ?></p>
					<input type="file" id="pasha-ic-file-input" accept="image/png, image/jpeg, image/webp, image/bmp, image/gif, image/x-icon" hidden>
					<button type="button" class="pasha-ic-btn secondary" onclick="document.getElementById('pasha-ic-file-input').click()">
						<?php echo esc_html__( 'Choose File', 'pasha-ic' ); ?>
					</button>
				</div>
			</div>

			<div id="pasha-ic-preview-area" class="pasha-ic-hidden">
				<div class="pasha-ic-preview-card">
					<div class="pasha-ic-preview-img-wrapper">
						<img id="pasha-ic-preview-img" src="" alt="Preview">
					</div>
					<div class="pasha-ic-file-info">
						<span id="pasha-ic-filename"></span>
						<span id="pasha-ic-filesize"></span>
					</div>
				</div>

				<div class="pasha-ic-controls">
					<div class="pasha-ic-control-group">
						<label for="pasha-ic-format-select"><?php echo esc_html__( 'Select format', 'pasha-ic' ); ?></label>
						<select id="pasha-ic-format-select" class="pasha-ic-select">
							<option value="image/webp">WebP</option>
							<option value="image/jpeg">JPG</option>
							<option value="image/png">PNG</option>
							<option value="image/bmp">BMP</option>
							<option value="image/x-icon">ICO</option>
						</select>
					</div>

					<div class="pasha-ic-control-group">
						<label for="pasha-ic-quality-range"><?php echo esc_html__( 'Quality', 'pasha-ic' ); ?> (<span id="pasha-ic-quality-value">90</span>%)</label>
						<input type="range" id="pasha-ic-quality-range" min="10" max="100" value="90" class="pasha-ic-range">
					</div>

					<button id="pasha-ic-convert-btn" class="pasha-ic-btn primary">
						<span class="btn-text"><?php echo esc_html__( 'Convert now', 'pasha-ic' ); ?></span>
						<div class="pasha-ic-spinner pasha-ic-hidden"></div>
					</button>
				</div>
			</div>

			<div id="pasha-ic-result-area" class="pasha-ic-hidden">
				<div class="pasha-ic-success-banner">
					<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check-circle-2"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m9 12 2 2 4-4"/></svg>
					<span><?php echo esc_html__( 'Conversion Complete!', 'pasha-ic' ); ?></span>
				</div>
				<a id="pasha-ic-download-btn" class="pasha-ic-btn success" download>
					<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-download"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
					<?php echo esc_html__( 'Download your converted image', 'pasha-ic' ); ?>
				</a>
				<button id="pasha-ic-reset-btn" class="pasha-ic-btn-text">
					<?php echo esc_html__( 'Convert another image', 'pasha-ic' ); ?>
				</button>
			</div>
		</div>
	</div>
	<?php
	return ob_get_clean();
}
add_shortcode( 'pasha_image_converter', 'pasha_ic_shortcode' );
