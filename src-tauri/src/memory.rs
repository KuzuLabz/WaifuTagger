use read_my_vram::{OsVramProvider, VramProvider};
use std::{fs, path::Path};
use sysinfo::{Disks, Pid, ProcessRefreshKind, ProcessesToUpdate, System};

#[derive(serde::Serialize)]
pub struct MemoryInfo {
    total_ram: u64,
    used_ram: u64,
    free_ram: u64,
}

#[derive(serde::Serialize)]
pub struct StorageInfo {
    total: u64,
    used: u64,
    free: u64,
}

#[derive(serde::Serialize)]
pub struct ProcessMemoryInfo {
    memory_bytes: u64, // Resident Set Size (RSS) - actual physical RAM used
}

pub fn get_dir_bytes<P: AsRef<Path>>(path: P) -> std::io::Result<u64> {
    let mut total_size = 0;

    if path.as_ref().is_dir() {
        for entry in fs::read_dir(path)? {
            let entry = entry?;
            let metadata = entry.metadata()?;

            if metadata.is_dir() {
                // Recursively calculate subdirectories
                total_size += get_dir_bytes(entry.path())?;
            } else {
                total_size += metadata.len();
            }
        }
    }

    Ok(total_size)
}

#[tauri::command]
pub async fn get_dir_size(path: String) -> Result<u64, String> {
    tauri::async_runtime::spawn_blocking(move || {
        get_dir_bytes(&path).map_err(|e| format!("Failed to read directory: {}", e))
    })
    .await
    .map_err(|e| format!("Failed to join directory scan task: {}", e))?
}

#[tauri::command]
pub async fn get_storage(path: String) -> Result<StorageInfo, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let target_path = Path::new(&path);

        // Refresh system disk information off the async worker threads
        let disks = Disks::new_with_refreshed_list();

        // Find the disk mount point that best matches (longest prefix) the requested path
        let mut best_match = None;
        let mut max_prefix_len = 0;

        for disk in disks.list() {
            let mount_point = disk.mount_point();
            if target_path.starts_with(mount_point) {
                let len = mount_point.as_os_str().len();
                if len >= max_prefix_len {
                    max_prefix_len = len;
                    best_match = Some(disk);
                }
            }
        }

        if let Some(disk) = best_match {
            let total_bytes = disk.total_space();
            let available_bytes = disk.available_space();
            let used_bytes = total_bytes.saturating_sub(available_bytes);

            Ok(StorageInfo {
                free: available_bytes,
                total: total_bytes,
                used: used_bytes,
            })
        } else {
            Err(format!("No disk mount point found matching path: {}", path))
        }
    })
    .await
    .map_err(|e| format!("Failed to join storage lookup task: {}", e))?
}

#[tauri::command]
pub async fn get_vram_memory() -> Option<MemoryInfo> {
    tauri::async_runtime::spawn_blocking(|| {
        let provider = OsVramProvider;
        let system = provider.get_system_vram().ok()?;

        Some(MemoryInfo {
            total_ram: system.total_system_mb,
            used_ram: system.total_used_mb,
            free_ram: system.total_free_mb,
        })
    })
    .await
    .ok()
    .flatten()
}

#[tauri::command]
pub async fn get_app_memory() -> Option<ProcessMemoryInfo> {
    tauri::async_runtime::spawn_blocking(|| {
        let mut sys = System::new();
        let pid = Pid::from_u32(std::process::id());

        // Start with 'nothing()' and enable ONLY memory tracking
        let refresh_kind = ProcessRefreshKind::nothing().with_memory();

        sys.refresh_processes_specifics(ProcessesToUpdate::Some(&[pid]), true, refresh_kind);

        sys.process(pid).map(|process| ProcessMemoryInfo {
            memory_bytes: process.memory(),
            // virtual_memory_bytes: process.virtual_memory(),
        })
    })
    .await
    .ok()
    .flatten()
}

#[tauri::command]
pub async fn get_memory_info() -> MemoryInfo {
    tauri::async_runtime::spawn_blocking(|| {
        let mut sys = System::new_all();
        // Refresh memory metrics to get real-time values
        sys.refresh_memory();

        MemoryInfo {
            total_ram: sys.total_memory(), // in bytes
            used_ram: sys.used_memory(),   // in bytes
            free_ram: sys.free_memory(),   // in bytes
        }
    })
    .await
    .unwrap_or_else(|_| MemoryInfo {
        total_ram: 0,
        used_ram: 0,
        free_ram: 0,
    })
}